// src/config/npsHierarchy.ts
// Adapter: converts the new multi-vehicle hierarchy shape into the
// legacy (level2/level3/level4/level5/level6) shape used by ProductNPSBuckets.

import {
    getProductNpsTgwHierarchy,
    type NpsHierarchy,
    type NpsGroup,
    type NpsProbe,
} from "./npsHierarchyData";

// ------------------------------------------------------------------
// Convert NpsHierarchy → legacy { level2, level3, level4, level5, level6 }
// ------------------------------------------------------------------
function convertToLegacyShape(newTree: NpsHierarchy): Record<string, any> {
    const out: Record<string, any> = {};

    for (const [groupName, group] of Object.entries(newTree) as [string, NpsGroup][]) {
        const level2: string[] = [...(group.level2 || [])];
        const level3: Record<string, string[]> = {};
        const level4: Record<string, Record<string, string[]>> = {};
        const level5: Record<string, Record<string, Record<string, string[]>>> = {};
        const level6: Record<
            string,
            Record<string, Record<string, Record<string, string[]>>>
        > = {};

        // ------ Groups WITH sub-complaints (probes map) ------
        if (group.probes) {
            for (const [sub, probes] of Object.entries(group.probes)) {
                const p = probes as NpsProbe[];

                // L4 question = probes[0].question
                const l4Question = p[0]?.question || "";
                level3[sub] = l4Question ? [l4Question] : [];

                if (!l4Question) continue;

                // L4 options = probes[0].options
                const l4Options = p[0]?.options || [];
                level4[sub] = { [l4Question]: l4Options };

                // L5 = probes[1]
                const p5 = p[1];
                if (p5 && p5.question) {
                    const l5Options = p5.options || [];
                    level5[sub] = {
                        [l4Question]: {
                            // level5 is keyed by L4 option, but the new data shares the same L5 question across all L4 options.
                            // We mirror it to every L4 option so lookups never miss.
                            ...(l4Options.length > 0
                                ? Object.fromEntries(
                                    l4Options.map((opt) => [opt, [p5.question, ...l5Options]])
                                )
                                : { "": [p5.question, ...l5Options] }),
                        },
                    };
                }

                // L6 = probes[2]
                const p6 = p[2];
                if (p6 && p6.question && p5 && p5.question) {
                    const l6Options = p6.options || [];
                    const buildL6ForL4 = (l4Opt: string) => {
                        const l5Options = p5.options || [];
                        return Object.fromEntries(
                            l5Options.map((l5Opt) => [l5Opt, [p6.question, ...l6Options]])
                        );
                    };
                    level6[sub] = {
                        [l4Question]: l4Options.length > 0
                            ? Object.fromEntries(l4Options.map((o) => [o, buildL6ForL4(o)]))
                            : { "": buildL6ForL4("") },
                    };
                }
            }
        }

        // ------ Groups WITHOUT sub-complaints (groupProbes) ------
        if (group.groupProbes && group.groupProbes.length > 0) {
            const gp = group.groupProbes;
            const syntheticSub = "—"; // single placeholder sub
            if (!level2.includes(syntheticSub)) level2.push(syntheticSub);

            const l4Question = gp[0]?.question || "";
            if (l4Question) {
                level3[syntheticSub] = [l4Question];
                level4[syntheticSub] = { [l4Question]: gp[0].options || [] };

                if (gp[1]?.question) {
                    level5[syntheticSub] = {
                        [l4Question]: {
                            ...Object.fromEntries(
                                (gp[0].options || [""]).map((opt) => [
                                    opt,
                                    [gp[1].question, ...(gp[1].options || [])],
                                ])
                            ),
                        },
                    };
                }
                if (gp[2]?.question && gp[1]?.question) {
                    const buildL6 = (l5Opt: string) => [
                        gp[2].question,
                        ...(gp[2].options || []),
                    ];
                    level6[syntheticSub] = {
                        [l4Question]: Object.fromEntries(
                            (gp[0].options || [""]).map((l4Opt) => [
                                l4Opt,
                                Object.fromEntries(
                                    (gp[1].options || [""]).map((l5Opt) => [
                                        l5Opt,
                                        buildL6(l5Opt),
                                    ])
                                ),
                            ])
                        ),
                    };
                }
            }
        }

        out[groupName] = { level2, level3, level4, level5, level6 };
    }

    return out;
}

// ------------------------------------------------------------------
// Cache the converted trees per vehicle type so we don't rebuild per render
// ------------------------------------------------------------------
const cache: Record<string, Record<string, any>> = {};

function getLegacyTree(vehicleType?: string): Record<string, any> {
    const key = (vehicleType || "2W_BIKE")
        .toUpperCase()
        .replace(/[\s-]+/g, "_");
    if (cache[key]) return cache[key];
    const newTree = getProductNpsTgwHierarchy(vehicleType);
    const legacy = convertToLegacyShape(newTree);
    cache[key] = legacy;
    return legacy;
}

// ------------------------------------------------------------------
// Public API (SAME as before — ProductNPSBuckets.tsx doesn't need to change)
// ------------------------------------------------------------------

const shouldUseCustomHierarchy = (
    customHierarchy: any,
    questionType?: string,
    vehicleType?: string
): boolean => {
    if (!customHierarchy || Object.keys(customHierarchy).length === 0) return false;

    const norm = (questionType || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (norm === "productnpstgwbuckets") return false;

    // 👇 NEW: if a vehicle type is explicitly set, prefer the vehicle tree
    // UNLESS the customHierarchy is a genuinely hand-authored tree
    if (vehicleType && vehicleType.trim() !== "") {
        const keys = Object.keys(customHierarchy);
        const looksLikeLegacy2WSnapshot =
            keys.includes("Booke issues") ||   // typo present in 2W_BIKE data
            keys.includes("Brake issues") ||
            keys.includes("Cable issues") ||
            keys.includes("Engine issues") ||
            keys.includes("Handle Bar issues");
        if (looksLikeLegacy2WSnapshot) return false;
    }

    return true;
};
export const getLevel1Options = (
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (shouldUseCustomHierarchy(customHierarchy, questionType, vehicleType)) {
        return Object.keys(customHierarchy);
    }
    return Object.keys(getLegacyTree(vehicleType));
};

export const getLevel2Options = (
    level1: string,
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (shouldUseCustomHierarchy(customHierarchy, questionType, vehicleType) && customHierarchy?.[level1]) {
        return customHierarchy[level1].level2 || [];
    }
    return getLegacyTree(vehicleType)[level1]?.level2 || [];
};


export const getLevel3Options = (
    level1: string,
    level2: string,
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (customHierarchy?.[level1]?.level3?.[level2])
        return customHierarchy[level1].level3[level2] || [];
    return getLegacyTree(vehicleType)[level1]?.level3?.[level2] || [];
};

export const getLevel4Options = (
    level1: string,
    level2: string,
    level3: string,
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (customHierarchy?.[level1]?.level4?.[level2]?.[level3])
        return customHierarchy[level1].level4[level2][level3] || [];
    return getLegacyTree(vehicleType)[level1]?.level4?.[level2]?.[level3] || [];
};

export const getLevel5Options = (
    level1: string,
    level2: string,
    level3: string,
    level4: string,
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (customHierarchy?.[level1]?.level5?.[level2]?.[level3]?.[level4])
        return customHierarchy[level1].level5[level2][level3][level4] || [];
    return (
        getLegacyTree(vehicleType)[level1]?.level5?.[level2]?.[level3]?.[level4] ||
        []
    );
};

export const getLevel6Options = (
    level1: string,
    level2: string,
    level3: string,
    level4: string,
    level5: string,
    customHierarchy?: any,
    questionType?: string,
    vehicleType?: string
): string[] => {
    if (
        customHierarchy?.[level1]?.level6?.[level2]?.[level3]?.[level4]?.[level5]
    )
        return customHierarchy[level1].level6[level2][level3][level4][level5] || [];
    return (
        getLegacyTree(vehicleType)[level1]?.level6?.[level2]?.[level3]?.[level4]?.[
        level5
        ] || []
    );
};


export const PRODUCT_NPS_TGW_HIERARCHY = getLegacyTree("2W_BIKE");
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
}; // placeholder if TGR not implemented yet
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
// placeholder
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
};// placeholder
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
}; // alias used by some legacy code
export const DEFAULT_CUSTOM_HIERARCHY = {
    "Level 1 Option A": { level2: ["Level 2 Option A1", "Level 2 Option A2"] },
    "Level 1 Option B": { level2: ["Level 2 Option B1"] },
};