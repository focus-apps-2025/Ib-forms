import axios from 'axios';

/**
 * Extract browser and device information from User-Agent string
 */
export const parseUserAgent = (userAgent) => {
  if (!userAgent) {
    return {
      browser: 'Unknown',
      device: 'Unknown',
      os: 'Unknown'
    };
  }

  // Detect Browser
  let browser = 'Unknown';
  if (userAgent.includes('Firefox')) browser = 'Firefox';
  else if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) browser = 'Chrome';
  else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
  else if (userAgent.includes('Edg')) browser = 'Edge';
  else if (userAgent.includes('Opera') || userAgent.includes('OPR')) browser = 'Opera';
  else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) browser = 'Internet Explorer';

  // Detect Device
  let device = 'Desktop';
  if (/Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
    if (/iPad|Tablet/i.test(userAgent)) {
      device = 'Tablet';
    } else {
      device = 'Mobile';
    }
  }

  // Detect OS
  let os = 'Unknown';
  if (userAgent.includes('Windows NT 10.0')) os = 'Windows 10';
  else if (userAgent.includes('Windows NT 6.3')) os = 'Windows 8.1';
  else if (userAgent.includes('Windows NT 6.2')) os = 'Windows 8';
  else if (userAgent.includes('Windows NT 6.1')) os = 'Windows 7';
  else if (userAgent.includes('Windows')) os = 'Windows';
  else if (userAgent.includes('Mac OS X')) os = 'macOS';
  else if (userAgent.includes('Android')) os = 'Android';
  else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';
  else if (userAgent.includes('Linux')) os = 'Linux';

  return { browser, device, os };
};

/**
 * Get IP address from request
 */
export const getClientIp = (req) => {
  // Check various headers for the real IP address
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  return req.headers['x-real-ip'] || 
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress ||
         req.ip ||
         'Unknown';
};

// Simple in-memory cache for IP locations & geocoding to prevent repetitive network requests
const ipCache = new Map();
const geocodeCache = new Map();
const MAX_CACHE_SIZE = 1000;

function setCache(cacheMap, key, value) {
  if (cacheMap.size >= MAX_CACHE_SIZE) {
    const firstKey = cacheMap.keys().next().value;
    cacheMap.delete(firstKey);
  }
  cacheMap.set(key, value);
}

/**
 * Get location data from IP address using free IP geolocation API
 * Uses fast 600ms timeout and in-memory cache to prevent blocking request handlers
 */
export const getLocationFromIp = async (ipAddress) => {
  try {
    // Skip for localhost/private IPs
    if (!ipAddress || 
        ipAddress === 'Unknown' || 
        ipAddress === '::1' || 
        ipAddress === '127.0.0.1' ||
        ipAddress.startsWith('192.168.') ||
        ipAddress.startsWith('10.') ||
        ipAddress.startsWith('172.')) {
      return {
        country: 'Local/Private Network',
        countryCode: 'XX',
        region: 'N/A',
        city: 'N/A',
        latitude: null,
        longitude: null,
        timezone: 'UTC',
        isp: 'Local Network'
      };
    }

    if (ipCache.has(ipAddress)) {
      return ipCache.get(ipAddress);
    }

    // Call free IP geolocation API with tight 600ms timeout
    const response = await axios.get(`http://ip-api.com/json/${ipAddress}`, {
      timeout: 600
    });

    if (response.data && response.data.status === 'success') {
      const result = {
        country: response.data.country || 'Unknown',
        countryCode: response.data.countryCode || 'XX',
        region: response.data.regionName || 'Unknown',
        city: response.data.city || 'Unknown',
        latitude: response.data.lat || null,
        longitude: response.data.lon || null,
        timezone: response.data.timezone || 'UTC',
        isp: response.data.isp || 'Unknown'
      };
      setCache(ipCache, ipAddress, result);
      return result;
    }

    return null;
  } catch (error) {
    // Non-critical, fall back silently
    return null;
  }
};

/**
 * Collect all submission metadata
 */
export const collectSubmissionMetadata = async (req, { includeLocation = true } = {}) => {
  const ipAddress = getClientIp(req);
  const userAgent = req.headers['user-agent'] || '';
  const { browser, device, os } = parseUserAgent(userAgent);

  const location = includeLocation ? await getLocationFromIp(ipAddress) : null;

  return {
    ipAddress,
    userAgent,
    browser,
    device,
    os,
    location: includeLocation
      ? location || {
          country: 'Unknown',
          countryCode: 'XX',
          region: 'Unknown',
          city: 'Unknown',
          latitude: null,
          longitude: null,
          timezone: 'UTC',
          isp: 'Unknown'
        }
      : null,
    submittedAt: new Date()
  };
};

/**
 * Reverse geocode coordinates to place name on backend (with caching & tight 600ms timeout)
 */
export const reverseGeocodeCoords = async (latitude, longitude) => {
  if (latitude == null || longitude == null) return null;
  const cacheKey = `${Number(latitude).toFixed(3)},${Number(longitude).toFixed(3)}`;
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  try {
    const res = await axios.get(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { timeout: 600 }
    );
    if (res.data) {
      const city = res.data.locality || res.data.city || '';
      const region = res.data.principalSubdivision || '';
      const country = res.data.countryName || '';
      const parts = Array.from(new Set([city, region, country].filter(Boolean)));
      const result = {
        city: city || null,
        region: region || null,
        country: country || null,
        displayName: parts.length > 0 ? parts.join(', ') : null
      };
      setCache(geocodeCache, cacheKey, result);
      return result;
    }
  } catch (err) {
    // Non-critical background feature, skip silently
  }
  return null;
};

/**
 * Helper to format location object into a clean readable string displaying Place Name (Lat, Long)
 */
export const formatLocationString = (location, capturedLocation) => {
  const cap = capturedLocation;
  const loc = location;

  const lat = cap?.latitude != null ? cap.latitude : loc?.latitude != null ? loc.latitude : null;
  const lng = cap?.longitude != null ? cap.longitude : loc?.longitude != null ? loc.longitude : null;

  const city = cap?.city || loc?.city || '';
  const region = cap?.region || loc?.region || '';
  const country = cap?.country || loc?.country || '';
  const dispName = cap?.displayName || loc?.displayName || '';

  let placeName = dispName;
  if (!placeName) {
    const parts = Array.from(new Set([city, region, country].filter(p => p && p !== 'Unknown' && p !== 'N/A')));
    placeName = parts.join(', ');
  }

  const coordsStr = (lat != null && lng != null) ? `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}` : '';

  if (placeName && coordsStr) {
    return `${placeName} (${coordsStr})`;
  } else if (placeName) {
    return placeName;
  } else if (coordsStr) {
    return `Lat/Long: ${coordsStr}`;
  }

  return 'Location Recorded';
};