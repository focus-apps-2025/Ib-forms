export const PRODUCT_NPS_HIERARCHY = {
    "Brakes Related": {
        level2: ["Brake Noise", "Brake Fade", "Brake Lock", "Brake Drag"],
        level3: {
            "Brake Noise": ["Front", "Rear", "Both"],
            "Brake Fade": ["Gradual", "Sudden"],
            "Brake Lock": ["Front", "Rear", "Both"],
            "Brake Drag": ["Continuous", "Intermittent"],
        },
        level4: {
            "Brake Noise": {
                Front: ["Squealing", "Grinding", "Clicking"],
                Rear: ["Squealing", "Grinding", "Clicking"],
                Both: ["Squealing", "Grinding", "Clicking"],
            },
        },
    },
    "Battery Related": {
        level2: ["Battery Drain", "Charging Issue", "Battery Swelling"],
        level3: {
            "Battery Drain": ["Fast Drain", "No Charge Retention"],
            "Charging Issue": ["Not Charging", "Slow Charging"],
            "Battery Swelling": ["Visible Swelling", "Performance Impact"],
        },
        level4: {
            "Battery Drain": {
                "Fast Drain": ["Normal Usage", "Idle Drain"],
                "No Charge Retention": ["Immediate Drain", "Within Hours"],
            },
            "Charging Issue": {
                "Not Charging": ["No Indicator", "Indicator On But Not Charging"],
                "Slow Charging": ["Takes Double Time", "Takes Triple Time"],
            },
        },
        level5: {
            "Battery Drain": {
                "Fast Drain": {
                    "Normal Usage": ["OEM Battery", "Aftermarket Battery"],
                    "Idle Drain": ["OEM Battery", "Aftermarket Battery"],
                },
            },
        },
    },
    "Engine Related": {
        level2: ["Engine Noise", "Oil Leak", "Engine Heat", "Rust"],
        level3: {
            "Engine Noise": ["Knocking", "Rattling", "Whistling"],
            "Oil Leak": ["Minor Leak", "Major Leak"],
            "Engine Heat": ["Overheating", "Running Hot"],
            Rust: ["Surface Rust", "Deep Rust"],
        },
        level4: {
            "Engine Noise": {
                Knocking: ["Idle", "Acceleration", "High Speed"],
                Rattling: ["Idle", "Acceleration", "High Speed"],
                Whistling: ["Idle", "Acceleration", "High Speed"],
            },
            "Engine Heat": {
                Overheating: ["Front", "Rear", "Both Sides"],
                "Running Hot": ["Front", "Rear", "Both Sides"],
            },
        },
        level5: {
            "Engine Noise": {
                Knocking: {
                    Idle: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    Acceleration: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    "High Speed": ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                },
                Rattling: {
                    Idle: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    Acceleration: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    "High Speed": ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                },
                Whistling: {
                    Idle: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    Acceleration: ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                    "High Speed": ["0-20 km/h", "20-40 km/h", "40-60 km/h", "60+ km/h"],
                },
            },
        },
    },
    "Jerking Related": {
        level2: ["Acceleration Jerk", "Braking Jerk", "Idle Jerk"],
        level3: {
            "Acceleration Jerk": ["Low Speed", "High Speed", "All Speeds"],
            "Braking Jerk": ["Sudden Stop", "Gradual Stop"],
            "Idle Jerk": ["Engine On", "Engine Off"],
        },
    },
    "Part not available": {
        level2: ["Manual Entry Required"],
    },
    "Pick up problem": {
        level2: ["Slow Pickup", "No Pickup", "Intermittent Pickup"],
        level3: {
            "Slow Pickup": ["From Standstill", "While Moving"],
            "No Pickup": ["Complete Failure", "Partial Failure"],
            "Intermittent Pickup": ["Random", "Pattern Based"],
        },
    },
    "Running off": {
        level2: ["Engine Stall", "Power Cut", "Sudden Shutdown"],
        level3: {
            "Engine Stall": ["While Idle", "While Moving"],
            "Power Cut": ["Complete", "Partial"],
            "Sudden Shutdown": ["With Warning", "Without Warning"],
        },
    },
    "Plug issue": {
        level2: ["Manual Entry Required"],
    },
    "Accident vehicle": {
        level2: ["Towing required", "Towing not required"],
    },
    "Body parts": {
        level2: [
            "Panel gap",
            "Squeaking noise",
            "Broken parts",
            "Paint peel",
            "Vibration noise",
        ],
    },
    "Chassis related": {
        level2: ["Handle shake", "Pulling one side", "Frame bend"],
    },
    "Chain / Sprocket": {
        level2: ["Chain noise", "Chain dry", "Sprocket wear"],
    },
    "Display / Speedometer": {
        level2: [
            "Speedometer not working",
            "Display blank",
            "Incorrect reading",
            "Buttons not working",
        ],
    },
    "Electrical / Wiring": {
        level2: [
            "Horn not working",
            "Light not working",
            "Indicator not working",
            "Wiring cut",
            "Fuse blown",
            "Sensor issue",
        ],
    },
    "Key / Lock": {
        level2: ["Key not turning", "Lock broken", "Remote not working"],
    },
    "Suspension": {
        level2: [
            "Front fork leak",
            "Rear shocker leak",
            "Hard suspension",
            "Soft suspension",
            "Noise from suspension",
        ],
    },
    "Tire / Wheel": {
        level2: ["Puncture", "Tire wear", "Wheel bend", "Air pressure drop"],
    },
    "Vehicle not starting": {
        level2: [
            "Self start not working",
            "Kick start not working",
            "Dead battery",
            "No spark",
        ],
    },
    "Vibration": {
        level2: [
            "Handlebar vibration",
            "Footrest vibration",
            "Seat vibration",
            "Overall vehicle vibration",
        ],
    },
    "Water wash": {
        level2: ["Not clean", "Water entered display", "Water entered engine"],
    },
    "Wheel lock": {
        level2: ["Front wheel lock", "Rear wheel lock"],
    },
};



export const PRODUCT_NPS_TGW_HIERARCHY: Record<string, any> = {
    "Brake issues": {
        level2: ["Brakes less effective", "Disk Pad Life is short", "Drum brake sound", "Lever play adjustment not proper", "Wheel locking issue"],
        level3: {
            "Brakes less effective": ["Drum brake", "Disk brake"],
            "Disk Pad Life is short": ["Drum brake", "Disk brake"],
            "Drum brake sound": ["Drum brake", "Disk brake"],
            "Lever play adjustment not proper": ["Drum brake", "Disk brake"],
            "Wheel locking issue": ["Drum brake", "Disk brake"],
        },
        level4: {
            "Brakes less effective": { "Drum brake": ["Front", "Rear", "Both"], "Disk brake": ["Front", "Rear", "Both"] },
            "Disk Pad Life is short": { "Drum brake": ["Front", "Rear", "Both"], "Disk brake": ["Front", "Rear", "Both"] },
            "Drum brake sound": { "Drum brake": ["Front", "Rear", "Both"], "Disk brake": ["Front", "Rear", "Both"] },
            "Lever play adjustment not proper": { "Drum brake": ["Front", "Rear", "Both"], "Disk brake": ["Front", "Rear", "Both"] },
            "Wheel locking issue": { "Drum brake": ["Front", "Rear", "Both"], "Disk brake": ["Front", "Rear", "Both"] },
        },
    },
    "Battery issues": {
        level2: ["Acid leak", "Battery Drain out", "Battery self discharge", "Rust / Corrosion on terminals", "Vehicle starting problem"],
        level3: {
            "Acid leak": ["OEM battery", "Local battery"],
            "Battery Drain out": ["OEM battery", "Local battery"],
            "Battery self discharge": ["OEM battery", "Local battery"],
            "Rust / Corrosion on terminals": ["OEM battery", "Local battery"],
            "Vehicle starting problem": ["OEM battery", "Local battery"],
        },
        level4: {
            "Acid leak": { "OEM battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"], "Local battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"] },
            "Battery Drain out": { "OEM battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"], "Local battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"] },
            "Battery self discharge": { "OEM battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"], "Local battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"] },
            "Rust / Corrosion on terminals": { "OEM battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"], "Local battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"] },
            "Vehicle starting problem": { "OEM battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"], "Local battery": ["Less than 6 months", "6-12 months", "12-18 months", "18-24 months", "More than 24 months"] },
        },
    },
    "Engine issues": {
        level2: ["Engine Noise", "Engine Overheating", "Engine Oil Leakage", "Engine Starting Problem", "Engine missing / Jerk"],
        level3: {
            "Engine Noise": ["Right Side", "Left Side", "Head Side", "Silencer Side"],
            "Engine Oil Leakage": ["Right Side", "Left Side", "Head Side", "Center"],
            "Engine Starting Problem": ["Morning starting problem", "Frequent starting problem"],
            "Engine missing / Jerk": ["During initial pickup", "While riding"],
        },
    },
    "Parts not available": {
        level2: ["Body panels", "Electrical parts", "Engine parts", "Cables", "Switches", "Sensors"],
    },
    "Pick up problem": {
        level2: ["Low pick up", "Vehicle not pulling load", "Vehicle struggling on inclined road"],
    },
    "Running off": {
        level2: ["Vehicle stopping in idle", "Vehicle stopping while running", "Vehicle stopping on speed breaker"],
    },
    "Plug issue": {
        level2: ["Spark plug getting short frequently", "Carbon fouling in spark plug"],
    },
    "Accident vehicle": {
        level2: ["Major accident", "Minor accident", "Frame bending", "Fork bending"],
    },
    "Body parts": {
        level2: [
            "Panel gap",
            "Color fading",
            "Sticker peeling",
            "Rusting",
            "Water entry in headlight / indicator",
            "Scratches on panels",
            "Parts breakage",
            "Vibration from body panels",
        ],
    },
    "Chassis related": {
        level2: ["Handle bar pulling one side", "Handle bar shaking / wobbling", "Hard steering", "Squeaking noise from chassis"],
    },
    "Chain / Sprocket": {
        level2: ["Chain noise", "Chain getting loose frequently", "Sprocket worn out early", "Chain breaking", "Rusting in chain"],
    },
    "Display / Speedometer": {
        level2: [
            "Display going blank",
            "Moisture inside display",
            "Scratches on glass",
            "Speed not showing",
            "Fuel gauge not working properly",
            "Buttons not working",
        ],
    },
    "Electrical / Wiring": {
        level2: [
            "Wiring harness short circuit",
            "Rodent bite / rat bite",
            "Horn not working",
            "Indicator not working",
            "Self starter not working",
            "Headlight bulb fusing frequently",
            "Switch not working",
        ],
    },
    "Key / Lock": {
        level2: ["Key not turning", "Ignition lock jammed", "Seat lock not opening", "Fuel tank lock issue"],
    },
    "Suspension": {
        level2: [
            "Front fork oil leakage",
            "Front suspension hard",
            "Front suspension bottoming out",
            "Rear shock absorber hard",
            "Rear shock absorber oil leak",
            "Squeaking noise from suspension",
        ],
        level3: {
            "Squeaking noise from suspension": ["Front", "Rear", "Both"],
        },
    },
    "Tire / Wheel": {
        level2: ["Tire wobbling", "Air leak / frequent puncture", "Uneven tire wear", "Alloy wheel crack / bend", "Spokes breaking"],
        level3: {
            "Tire wobbling": ["Front", "Rear", "Both"],
            "Air leak / frequent puncture": ["Front", "Rear", "Both"],
            "Uneven tire wear": ["Front", "Rear", "Both"],
            "Alloy wheel crack / bend": ["Front", "Rear", "Both"],
            "Spokes breaking": ["Front", "Rear", "Both"],
        },
    },
    "Vehicle not starting": {
        level2: ["Self start not working", "Kick start not working", "Dead battery", "No spark"],
    },
    "Vibration": {
        level2: ["Handlebar vibration", "Footrest vibration", "Seat vibration", "Overall vehicle vibration"],
    },
    "Water wash": {
        level2: ["Not clean", "Water entered display", "Water entered engine"],
    },
    "Wheel lock": {
        level2: ["Front wheel lock", "Rear wheel lock"],
    },
};

export const SERVICE_NPS_TGR_HIERARCHY: Record<string, any> = {
    "Resolution of Problem": {
        level2: ["Resolving the reported issues in First Time Right", "Faster Resolution of issues", "Based on Past Experience"]
    },
    "Parts availability": {
        level2: ["Parts availability"]
    },
    "Skilled Manpower": {
        level2: ["Works Manager", "Service Advisors", "Technicians", "Customer Care Executive"]
    },
    "Washing Quality": {
        level2: ["Proper Washing Done", "Proper Polishing Done", "Satisfied with Dry Wash"]
    },
    "Service Adviser Behavior": {
        level2: ["Well , Behaved", "Listened Attentively", "Politeness", "Groomed , Dressed Well"]
    },
    "Cost & Explanation": {
        level2: ["Reasonable Cost", "Jobs are explained", "Invoice Given & Explained"]
    },
    "Warranty Policy": {
        level2: ["Beyond Period Warranty Given", "Ease of Warranty Process", "Battery Warranty Given", "Tyre Warranty Given"]
    },
    "Waiting Time": {
        level2: ["Quick Job Card Opening", "Quick Delivery Process", "Quick Billing Process", "Delivered on Promised Time", "Quick Service Done"]
    },
    "Customer Lounge Amenities": {
        level2: ["Tea , Coffee Vending Machine", "AC", "TV", "WIFI", "Magazines , Newspaper", "Comfortable Seating"]
    },
    "Operating Hours": {
        level2: ["Sunday Opening", "After 7.00 PM Availability", "Before 09:00 AM Workshop Opening"]
    },
    "Workshop Facilities": {
        level2: ["Pick up & Drop", "Express Service", "AMC", "RSA", "Live Streaming", "Paper Less Workshop", "Work in Progress Updates", "Refreshment at Lounge", "What's App Updates", "Clear Communication"]
    }
};

export const SERVICE_NPS_TGW_HIERARCHY: Record<string, any> = {
    "Resolution of Problem": {
        level2: [
            "Repetition of Issues since Last Service",
            "Repetition of issues since Purchase",
            "Facing New issues post Service",
            "Not resolving the said issues",
            "Based on Past Experience"
        ]
    },
    "Parts availability": {
        level2: [
            "Please ask the specific Part Name!",
            "1.",
            "2.",
            "3."
        ]
    },
    "Skilled Manpower": {
        level2: [
            "Works Manager",
            "Service Advisors",
            "Technicians",
            "Customer Care Executive"
        ]
    },
    "Washing Quality": {
        level2: [
            "Polishing not done",
            "Not washed properly",
            "Not at all washed",
            "Not satisfied with Dry Wash"
        ]
    },
    "Service Adviser Behavior": {
        level2: [
            "Behaving Rudely",
            "Not Listening",
            "Not giving proper Justification",
            "Not Groomed , Dressed Well"
        ]
    },
    "Cost & Explanation": {
        level2: [
            "Over Charging",
            "More Additional Jobs Done",
            "Parts Costs are High",
            "Invoice Not Explained",
            "Invoice Not Given"
        ]
    },
    "Warranty Policy": {
        level2: [
            "Warranty Not given in Warranty Period",
            "Asked Money for Warranty Replacement",
            "Battery Warranty Denied",
            "Tyre Warranty Denied"
        ]
    },
    "Waiting Time": {
        level2: [
            "More waiting at Job Card opening",
            "More Waiting for Delivery Process",
            "More Waiting at Billing Process",
            "Not delivered on Promised Time",
            "High Time took for Service"
        ]
    },
    "Customer Lounge Amenities": {
        level2: [
            "Tea , Coffee Vending Machine",
            "AC",
            "TV",
            "WIFI",
            "Magazines , Newspaper",
            "Comfortable Seating"
        ]
    },
    "Operating Hours": {
        level2: [
            "Sunday Opening",
            "After 7.00 PM Availability",
            "Before 09:00 AM Workshop Opening"
        ]
    },
    "Workshop Facilities": {
        level2: [
            "Pick up & Drop",
            "Express Service",
            "AMC",
            "RSA",
            "Live Streaming",
            "Paper Less Workshop",
            "Work in Progress Updates",
            "Refreshment at Lounge",
            "What's App Updates",
            "Clear Communication"
        ]
    },
    "Location": {
        level2: [
            "Can you explain in detail ?"
        ]
    }
};

export const PRODUCT_NPS_TGR_HIERARCHY: Record<string, any> = {
    "Brake": {
        level2: [
            "Good Braking performance",
            "Disc brake is good (applicable for Apache, Raider, Ntorq, Jupiter)",
            "ABS is good (applicable for Apache, Raider, Ntorq)"
        ]
    },
    "Electrical": {
        level2: [
            "Headlight Power is good",
            "Headlight brightness is good",
            "Battery life is more",
            "Connected cluster (applicable only for Apache, Ntorq)",
            "Speedometer features"
        ]
    },
    "Engine": {
        level2: [
            "Good Engine",
            "Durable Engine",
            "Good Engine power"
        ]
    },
    "Load": {
        level2: [
            "Good to carry more pillions",
            "Good to carry heavy load"
        ]
    },
    "Maintenance": {
        level2: [
            "Easy maintenance"
        ]
    },
    "Mileage": {
        level2: [
            "Good mileage"
        ]
    },
    "Mirror": {
        level2: [
            "Big, widder mirror"
        ]
    },
    "Vehicle": {
        level2: [
            "Strong chassis",
            "Durable vehicle",
            "Good speed",
            "Good built quality",
            "Good performance",
            "Good control , Stability",
            "Good pickup , torque",
            "Acceleration",
            "Smooth riding"
        ]
    },
    "Seat": {
        level2: [
            "Comfortable Seat",
            "Bigger & widder seat"
        ]
    },
    "Roof top (soft top) (applicable only for 3wheeler-King)": {
        level2: [
            "Good soft top",
            "Stylish soft top",
            "Soft top life is more"
        ]
    },
    "Sound": {
        level2: [
            "Engine sound is good",
            "Exhaust sound is good"
        ]
    },
    "Spare parts": {
        level2: [
            "Spare parts available",
            "Spare parts are cheaper"
        ]
    },
    "Style": {
        level2: [
            "Good look , style",
            "Stylish Headlight",
            "Stylish fuel tank",
            "Stylish Seat",
            "Stylish alloy wheel",
            "Stylish mirror",
            "Stylish visor"
        ]
    },
    "Suspension": {
        level2: [
"Based on Past Experience"
        ]
    },
    "Parts availability": {
        level2: [
            "Please ask the specific Part Name!",
            "1.",
            "2.",
            "3."
        ]
    },
    "Skilled Manpower": {
        level2: [
            "Works Manager",
            "Service Advisors",
            "Technicians",
            "Customer Care Executive"
        ]
    },
    "Washing Quality": {
        level2: [
            "Polishing not done",
            "Not washed properly",
            "Not at all washed",
            "Not satisfied with Dry Wash"
        ]
    },
    "Service Adviser Behavior": {
        level2: [
            "Behaving Rudely",
            "Not Listening",
            "Not giving proper Justification",
            "Not Groomed , Dressed Well"
        ]
    },
    "Cost & Explanation": {
        level2: [
            "Over Charging",
            "More Additional Jobs Done",
            "Parts Costs are High",
            "Invoice Not Explained",
            "Invoice Not Given"
        ]
    },
    "Warranty Policy": {
        level2: [
            "Warranty Not given in Warranty Period",
            "Asked Money for Warranty Replacement",
            "Battery Warranty Denied",
            "Tyre Warranty Denied"
        ]
    },
    "Waiting Time": {
        level2: [
            "More waiting at Job Card opening",
            "More Waiting for Delivery Process",
            "More Waiting at Billing Process",
            "Not delivered on Promised Time",
            "High Time took for Service"
        ]
    },
    "Customer Lounge Amenities": {
        level2: [
            "Tea , Coffee Vending Machine",
            "AC",
            "TV",
            "WIFI",
            "Magazines , Newspaper",
            "Comfortable Seating"
        ]
    },
    "Operating Hours": {
        level2: [
            "Sunday Opening",
            "After 7.00 PM Availability",
            "Before 09:00 AM Workshop Opening"
        ]
    },
    "Workshop Facilities": {
        level2: [
            "Pick up & Drop",
            "Express Service",
            "AMC",
            "RSA",
            "Live Streaming",
            "Paper Less Workshop",
            "Work in Progress Updates",
            "Refreshment at Lounge",
            "What's App Updates",
            "Clear Communication"
        ]
    },
    "Location": {
        level2: [
            "Can you explain in detail ?"
        ]
    }
};

export const DEFAULT_CUSTOM_HIERARCHY = {
    "Category 1": {
        level2: ["Option 1.1", "Option 1.2"],
        level3: {
            "Option 1.1": ["Sub Option 1.1.1", "Sub Option 1.1.2"]
        }
    },
    "Category 2": {
        level2: ["Option 2.1"]
    },
    "Category 3": {
        level2: []
    }
};

const getActiveHierarchy = (customHierarchy?: any, questionType?: string): Record<string, any> => {
    if (customHierarchy && Object.keys(customHierarchy).length > 0) return customHierarchy;
    const norm = (questionType || "").toLowerCase().trim().replace(/[\s_-]+/g, "");
    if (norm === "productnpstgrbuckets") return PRODUCT_NPS_TGR_HIERARCHY;
    if (norm === "productnpstgwbuckets") return PRODUCT_NPS_TGW_HIERARCHY;
    if (norm === "servicenpstgrbuckets") return SERVICE_NPS_TGR_HIERARCHY;
    if (norm === "servicenpstgwbuckets") return SERVICE_NPS_TGW_HIERARCHY;
    if (norm.includes("customhierarchy") || norm.includes("hierarchical")) return DEFAULT_CUSTOM_HIERARCHY;
    return PRODUCT_NPS_HIERARCHY;
};

export const getLevel1Options = (customHierarchy?: any, questionType?: string): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const hidden = customHierarchy?._hidden || [];
    return Object.keys(hierarchy).filter(key => key !== '_hidden' && !hidden.includes(key));
};

export const getLevel2Options = (level1: string, customHierarchy?: any, questionType?: string): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const category = hierarchy[level1];
    const hidden = customHierarchy?._hidden || [];
    const prefix = `${level1}/`;
    return (category?.level2 || []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};

export const getLevel3Options = (level1: string, level2: string, customHierarchy?: any, questionType?: string): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const category = hierarchy[level1];
    if (!category?.level3) return [];
    const hidden = customHierarchy?._hidden || [];
    const prefix = `${level1}/${level2}/`;
    return ((category.level3 as any)[level2] || []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};

export const getLevel4Options = (
    level1: string,
    level2: string,
    level3: string,
    customHierarchy?: any,
    questionType?: string
): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const category = hierarchy[level1];
    if (!category?.level4) return [];
    const level4Data = (category.level4 as any)[level2];
    if (!level4Data) return [];
    const hidden = customHierarchy?._hidden || [];
    const prefix = `${level1}/${level2}/${level3}/`;
    return (level4Data[level3] || []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};

export const getLevel5Options = (
    level1: string,
    level2: string,
    level3: string,
    level4: string,
    customHierarchy?: any,
    questionType?: string
): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const category = hierarchy[level1];
    if (!category?.level5) return [];
    const level5Data = (category.level5 as any)[level2];
    if (!level5Data) return [];
    const level5SubData = level5Data[level3];
    if (!level5SubData) return [];
    const hidden = customHierarchy?._hidden || [];
    const prefix = `${level1}/${level2}/${level3}/${level4}/`;
    return (level5SubData[level4] || []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};

export const getLevel6Options = (
    level1: string,
    level2: string,
    level3: string,
    level4: string,
    level5: string,
    customHierarchy?: any,
    questionType?: string
): string[] => {
    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const category = hierarchy[level1];
    if (!category?.level6) return [];
    const level6Data = (category.level6 as any)[level2];
    if (!level6Data) return [];
    const level6SubData = level6Data[level3];
    if (!level6SubData) return [];
    const level6SubSubData = level6SubData[level4];
    if (!level6SubSubData) return [];
    const hidden = customHierarchy?._hidden || [];
    const prefix = `${level1}/${level2}/${level3}/${level4}/${level5}/`;
    return (level6SubSubData[level5] || []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};

export const getLevelOptionsAtDepth = (
    path: string[],
    customHierarchy?: any,
    questionType?: string
): string[] => {
    if (path.length === 0) return getLevel1Options(customHierarchy, questionType);
    if (path.length === 1) return getLevel2Options(path[0], customHierarchy, questionType);
    if (path.length === 2) return getLevel3Options(path[0], path[1], customHierarchy, questionType);
    if (path.length === 3) return getLevel4Options(path[0], path[1], path[2], customHierarchy, questionType);
    if (path.length === 4) return getLevel5Options(path[0], path[1], path[2], path[3], customHierarchy, questionType);
    if (path.length === 5) return getLevel6Options(path[0], path[1], path[2], path[3], path[4], customHierarchy, questionType);

    const hierarchy = getActiveHierarchy(customHierarchy, questionType);
    const hidden = customHierarchy?._hidden || [];
    const level1 = path[0];
    const category = hierarchy[level1];
    if (!category) return [];

    const depthKey = `level${path.length + 1}`;
    if (!category[depthKey]) return [];

    let curr = category[depthKey];
    for (let i = 1; i < path.length - 1; i++) {
        if (!curr || typeof curr !== 'object') return [];
        curr = curr[path[i]];
    }
    const lastSelected = path[path.length - 1];
    const list = Array.isArray(curr) ? curr : (curr?.[lastSelected] || []);
    const prefix = path.join('/') + '/';
    return (Array.isArray(list) ? list : []).filter((opt: string) => !hidden.includes(`${prefix}${opt}`));
};
