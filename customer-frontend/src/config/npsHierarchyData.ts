// Auto-generated from 2wscooter.xlsx, 2wbike.xlsx and 3w.xlsx.
// Source columns: L2 = Complaint group, L3 = Sub complaint, L4/L5/L6 = probing questions.
// Applicability notes like "(applicable only for Apache, Ntorq)" were resolved per vehicle type.
// NOTE: the sheets label the gear block "lkm" - renamed to "Gear issues" here (change back if your data uses "lkm").

export type NpsVehicleType = "2W_SCOOTER" | "2W_BIKE" | "3W";

export interface NpsProbe {
    question: string;
    options: string[];          // empty when openText is true or when `conditional` is used
    openText?: boolean;         // "Capture in open Text box"
    conditional?: NpsProbe[];   // asked depending on the previous answer
}

export interface NpsGroup {
    level2: string[];                       // sub complaints (sheet L3)
    probes?: Record<string, NpsProbe[]>;    // sub complaint -> [L4, L5, L6] probing questions
    groupProbes?: NpsProbe[];               // groups with no sub complaint (e.g. Battery issues) -> [L4, L5, L6]
}

export type NpsHierarchy = Record<string, NpsGroup>;

const HIERARCHY_2W_SCOOTER: NpsHierarchy = {
    "Brake issues": {
        "level2": [
            "Front brake noise",
            "Front brake poor",
            "Front Brake tight",
            "Rear brake noise",
            "Rear brake poor",
            "Rear brake tight",
            "ABS Not working"
        ],
        "probes": {
            "Front brake noise": [
                {
                    "question": "When this happening?",
                    "options": [
                        "Moring time only",
                        "All time brake noise"
                    ]
                }
            ],
            "Front brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever touching accelerator",
                        "Lever play loose",
                        "Stopping distance is high",
                        "Brake shoe quick wear",
                        "Disc pad quick wear"
                    ]
                }
            ],
            "Front Brake tight": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever play tight",
                        "hard to apply brake"
                    ]
                }
            ],
            "Rear brake noise": [
                {
                    "question": "When this happening?",
                    "options": [
                        "Moring time only",
                        "All time brake noise"
                    ]
                }
            ],
            "Rear brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Pedal not return",
                        "Lever play loose",
                        "Stopping distance is high",
                        "Brake shoe quick wear",
                        "Disc pad quick wear"
                    ]
                }
            ],
            "Rear brake tight": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever play tight",
                        "hard to apply brake"
                    ]
                }
            ],
            "ABS Not working": [
                {
                    "question": "Where?",
                    "options": [
                        "Front",
                        "Rear"
                    ]
                },
                {
                    "question": "Any oil leakage in cylinder?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                }
            ]
        }
    },
    "Cable issues": {
        "level2": [
            "Brake cable",
            "Speedo cable"
        ],
        "probes": {
            "Brake cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ],
            "Speedo cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Clutch issues": {
        "level2": [
            "Clutch loose",
            "Clutch Noise",
            "Clutch hard",
            "Clutch life is low"
        ],
        "probes": {
            "Clutch loose": [
                {
                    "question": "Why any specific problem?",
                    "options": [],
                    "openText": true
                }
            ],
            "Clutch Noise": [
                {
                    "question": "At what speed clutch noise is coming?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Clutch hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever Play Low",
                        "Hard to operate clutch lever"
                    ]
                }
            ],
            "Clutch life is low": [
                {
                    "question": "Why it is?",
                    "options": [
                        "Clutch plate wear",
                        "Clutch plate burning"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the clutch?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Electrical issues": {
        "level2": [
            "Speedometer issue",
            "TSL (Indicator)",
            "Head light",
            "Tail lamp not working",
            "Horn",
            "Switch problem",
            "Locks not working"
        ],
        "probes": {
            "Speedometer issue": [
                {
                    "question": "What is the issue in speedometer?",
                    "options": [
                        "Speed is not showing",
                        "Odometer not working",
                        "fuel indication issue",
                        "Water entry in display",
                        "Speedometer display crack",
                        "Neutral indication not working",
                        "Service reminder",
                        "Low Battery symbol display",
                        "Engine warning temperature",
                        "Side stand symbol",
                        "Mode not changing",
                        "Bluetooth not connecting",
                        "MIL glowing"
                    ]
                }
            ],
            "TSL (Indicator)": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Beeper Sound not coming",
                        "Light Not working",
                        "water entry",
                        "crack"
                    ]
                },
                {
                    "question": "Which side was the issue?",
                    "options": [
                        "Front LH side",
                        "Front RH side",
                        "Front both side",
                        "Rear LH side",
                        "FRear RH side",
                        "FRear both side"
                    ]
                }
            ],
            "Head light": [
                {
                    "question": "What type of headlight?",
                    "options": [
                        "LED headlamp"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Low intensity",
                        "Focus not Ok",
                        "High beam not working",
                        "Low beam not working",
                        "Both high and low beam not working",
                        "Pass by not working",
                        "Water entry in headlamp",
                        "Low headlamp brightness"
                    ]
                }
            ],
            "Tail lamp not working": [
                {
                    "question": "What type of Tail lamp?",
                    "options": [
                        "LED"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "not working",
                        "water entry"
                    ]
                }
            ],
            "Horn": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Not working",
                        "low sound",
                        "change in tone",
                        "intermittent working"
                    ]
                }
            ],
            "Switch problem": [
                {
                    "question": "Which switch was problem?",
                    "options": [
                        "Self start switch",
                        "High or low beam switch",
                        "Pass by switch",
                        "Indicator switch",
                        "Kill switch",
                        "Hazard switch"
                    ]
                }
            ],
            "Locks not working": [
                {
                    "question": "Which lock was issue?",
                    "options": [
                        "Ignition key not working",
                        "Side lock not working",
                        "Fuel tank cap lock not working"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "Hard",
                        "Loose",
                        "Stuckup",
                        "sometimes not working"
                    ]
                }
            ]
        }
    },
    "Engine issues": {
        "level2": [
            "Engine oil leak",
            "Engine parts rust"
        ],
        "probes": {
            "Engine oil leak": [
                {
                    "question": "In which location?",
                    "options": [
                        "Cylinder head",
                        "Engine bottom drain hole",
                        "Oil cooler",
                        "clutch side",
                        "Magneto side",
                        "chain sprocket side",
                        "Unknown"
                    ]
                }
            ],
            "Engine parts rust": [
                {
                    "question": "Where is the rust and specify the location name?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Gear issues": {
        "level2": [
            "Gear noise",
            "Gear shifting hard",
            "Not Coming to Neutral",
            "Additional gear required"
        ],
        "probes": {
            "Gear noise": [
                {
                    "question": "When noise is coming?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Gear shifting hard": [
                {
                    "question": "When it is hard?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Not Coming to Neutral": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Stuck up",
                        "indication not showing properly"
                    ]
                }
            ],
            "Additional gear required": [
                {
                    "question": "Why it is required?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Handle Bar issues": {
        "level2": [
            "Handle bar noise",
            "Handle bar loose/ Tight /jam",
            "handle bar bend",
            "Handle Bar shaking",
            "Handle bar vibration"
        ],
        "probes": {
            "Handle bar noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Handle bar loose/ Tight /jam": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "If any specific speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "handle bar bend": [
                {
                    "question": "How?",
                    "options": [
                        "Looks like bend",
                        "Bend after any incident"
                    ]
                },
                {
                    "question": "Is vehicle fall down?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                },
                {
                    "question": "If Yes, when it is?",
                    "options": [
                        "during Running",
                        "Parking"
                    ]
                }
            ],
            "Handle Bar shaking": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Shaking at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Handle bar vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Kicker issues": {
        "level2": [
            "Kicker hard",
            "Kicker oil leakage",
            "Kicker slip",
            "Kicker loose"
        ],
        "probes": {
            "Kicker hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Difficult to kick",
                        "Kick stuck",
                        "Kick not returning"
                    ]
                }
            ],
            "Kicker oil leakage": [],
            "Kicker slip": [],
            "Kicker loose": []
        }
    },
    "Low Mileage": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What mileage are you getting?",
                "options": [
                    "less than 20km",
                    "20-30km",
                    "30-40km",
                    "40-50km",
                    "more than 50km"
                ]
            },
            {
                "question": "What is your average Speed using regularly?",
                "options": [
                    "Less than 50kmph",
                    "50 - 60kmph",
                    "60 - 70kmph",
                    "70 - 80kmph",
                    "more than 80kmph"
                ]
            },
            {
                "question": "What kind of traffic are you mostly using?",
                "options": [
                    "More traffic",
                    "less traffic"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            }
        ]
    },
    "Low Speed": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is top speed are you getting now?",
                "options": [
                    "less than 50kmph",
                    "50-60kmph",
                    "60-70kmph",
                    "70-80kmph",
                    "80-90kmph",
                    "90-100kmph",
                    "morethan 100kmph"
                ]
            },
            {
                "question": "What is the top speed are you Expecting?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Muffler issues": {
        "level2": [
            "Muffler Noise",
            "Muffler smoke more",
            "Muffler Rust"
        ],
        "probes": {
            "Muffler Noise": [
                {
                    "question": "What kind of noise?",
                    "options": [
                        "Muffler Guard rattling",
                        "Misfiring noise",
                        "tone changes",
                        "Others"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Muffler smoke more": [
                {
                    "question": "What kind of smoke?",
                    "options": [
                        "White smoke",
                        "black smoke"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Idling speed",
                        "While running"
                    ]
                }
            ],
            "Muffler Rust": [
                {
                    "question": "Where is the rust and specify the location?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Starting trouble": {
        "level2": [
            "Self start problem",
            "Kick start problem"
        ],
        "probes": {
            "Self start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Taking Many self for starting",
                        "in gear condition",
                        "Not at all starting"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Morning time",
                        "During long parking",
                        "Not starting after driving few km's"
                    ]
                }
            ],
            "Kick start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Takes too many kicks",
                        "Kick hard"
                    ]
                }
            ]
        }
    },
    "Suspension issues": {
        "level2": [
            "Front suspension Noise",
            "Oil leak from front suspension",
            "Front suspension Hard",
            "Front suspension Soft",
            "Oil leak from rear suspension",
            "Rear suspension Hard",
            "Rear suspension Soft",
            "Rear suspension Noise"
        ],
        "probes": {
            "Front suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Oil leak from front suspension": [],
            "Front suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Oil leak from rear suspension": [],
            "Rear suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Vehicle noise": {
        "level2": [
            "Front side noise",
            "Rear side noise"
        ],
        "probes": {
            "Front side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Meter noise",
                        "Front mudguard",
                        "Front panel noise",
                        "Wisor noise",
                        "Headlamp rattling noise",
                        "Floor board",
                        "Lockset noise",
                        "Petrol cap noise",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Kicker noise",
                        "Rear mudguard",
                        "Accessories noise",
                        "Rear panel noise",
                        "Seat noise",
                        "Muffler noise",
                        "gear box",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ]
        }
    },
    "Vibration": {
        "level2": [
            "Front side vibration",
            "Rear side vibration",
            "Foot rest vibration"
        ],
        "probes": {
            "Front side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Wisor Vibration",
                        "Foot rest vibration",
                        "Handle bar",
                        "Speedometer",
                        "Juddering",
                        "Seat vibration",
                        "Tank vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Clutch vibration",
                        "pillion handle vibration",
                        "Muffler vibration",
                        "Saree guard vibration",
                        "Seat vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Foot rest vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Mirror": {
        "level2": [
            "Mirror loose",
            "Mirror vibration",
            "Mirror small size"
        ],
        "probes": {
            "Mirror loose": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                }
            ],
            "Mirror vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Mirror small size": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                },
                {
                    "question": "What is customer expectation?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Wheel / Tyre issues": {
        "level2": [
            "Front wheel noise",
            "Front wheel wobbling",
            "Front tyre skidding",
            "Front tyre weak/less life",
            "Front wheel tight",
            "Front widder tyre required",
            "Rear wheel noise",
            "Rear wheel wobbling",
            "Rear tyre skidding",
            "Rear tyre weak/less life",
            "Rear wheel tight",
            "Rear widder tyre required"
        ],
        "probes": {
            "Front wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Front wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front tyre skidding": [
                {
                    "question": "Skidding at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "50-80",
                        "more than 80 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front wheel tight": [],
            "Front widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ],
            "Rear wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear tyre skidding": [
                {
                    "question": "Skidding at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "50-80",
                        "more than 80 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear wheel tight": [],
            "Rear widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Battery issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is the issue in battery?",
                "options": [
                    "Battery drain quickly",
                    "Battery life is less",
                    "Battery out of warranty"
                ]
            },
            {
                "question": "What is the Life or frequency of change the Battery?",
                "options": [
                    "less than 1000km",
                    "1000-5000km",
                    "5000-10000km",
                    "10000-15000km",
                    "15000-20000km",
                    "more than 20000 kms"
                ]
            },
            {
                "question": "Which brand battery in the vehicle?",
                "options": [
                    "Exide",
                    "Amron",
                    "Amco",
                    "TATA green"
                ]
            }
        ]
    },
    "Jerking issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "In what speed vehicle get jerking?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "If vehicle get Jerking in specific gear?",
                "options": [
                    "Yes",
                    "No"
                ]
            },
            {
                "question": "If previous is yes means, in which gear the vehicle get Jerking?",
                "options": [
                    "1st gear",
                    "2nd gear",
                    "3rd gear",
                    "4th gear",
                    "5th gear"
                ]
            }
        ]
    },
    "Part not available": {
        "level2": [],
        "groupProbes": [
            {
                "question": "Which part not available?",
                "options": [],
                "openText": true
            },
            {
                "question": "In which Location it is not available?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Pick-up problem": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When this Pick-up problem occur, in what speed?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            },
            {
                "question": "What kind of road condition?",
                "options": [
                    "Plain Road",
                    "gradient road"
                ]
            }
        ]
    },
    "Running off": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When is the vehicle getting Running off?",
                "options": [
                    "Slow speed (less than 30 kmph)",
                    "High speed (more than 50 kmph)",
                    "During idle condition",
                    "While Crossing speed breaker",
                    "While De-acceleration",
                    "While applying brake",
                    "While applying clutch"
                ]
            },
            {
                "question": "When it is happening?",
                "options": [
                    "Vehicle running off in morning",
                    "after heating the engine",
                    "any time"
                ]
            },
            {
                "question": "How frequently it is happening?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Throttle / Accelerator issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Accelearator hard",
                    "Accelearator loose",
                    "RPM auto rasing"
                ]
            }
        ]
    },
    "Vehicle body parts issue": {
        "level2": [
            "Low ground clearance",
            "Stand Problem",
            "Paint issue",
            "Panel issue"
        ],
        "probes": {
            "Low ground clearance": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Stand Problem": [
                {
                    "question": "Which stand?",
                    "options": [
                        "Side stand",
                        "center stand"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Loose",
                        "tight",
                        "Returnability"
                    ]
                }
            ],
            "Paint issue": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Paint peel off",
                        "Paint faded",
                        "Paint scratch"
                    ]
                },
                {
                    "question": "Can you specify the location, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Panel issue": [
                {
                    "question": "Which side is the issue?",
                    "options": [
                        "Front",
                        "Rear",
                        "LH side",
                        "RH side"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Fitment gap",
                        "loose fitment",
                        "Alignment problem",
                        "damage",
                        "dent"
                    ]
                }
            ]
        }
    },
    "Fuel related issue": {
        "level2": [
            "Petrol leakage",
            "Low fuel tank capacity"
        ],
        "probes": {
            "Petrol leakage": [
                {
                    "question": "In which Location petrol leakage happening, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Low fuel tank capacity": [
                {
                    "question": "Usually how many Kms are Customer using daily?",
                    "options": [
                        "Lessthan 50kms",
                        "50 - 100kms",
                        "100 - 150kms",
                        "150 - 200kms",
                        "morethan 200kms"
                    ]
                },
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Low Boot space": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of problem?",
                "options": [
                    "Utility box size is small",
                    "No. of utility box is less"
                ]
            },
            {
                "question": "Comparing with which competition model?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Seat issue": {
        "level2": [
            "Wider / Comfortable seat required"
        ],
        "probes": {
            "Wider / Comfortable seat required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        },
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Worn-out quickly",
                    "Tear-off quickly",
                    "Rider seat not comfortable",
                    "Pillion seat not comfortable",
                    "While applying brake seat was slippery"
                ]
            }
        ]
    },
    "Fastner issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Bolt & Nut getting loose frequently",
                    "Screw missing",
                    "Misalignment"
                ]
            }
        ]
    }
};

const HIERARCHY_2W_BIKE: NpsHierarchy = {
    "Booke issues": {
        "level2": [
            "Front brake noise",
            "Front brake poor",
            "Front Brake tight",
            "Rear brake noise",
            "Rear brake poor",
            "Rear brake tight",
            "ABS Not working"
        ],
        "probes": {
            "Front brake noise": [
                {
                    "question": "When this happening?",
                    "options": [
                        "Moring time only",
                        "All time brake noise"
                    ]
                }
            ],
            "Front brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever touching accelerator",
                        "Lever play loose",
                        "Stopping distance is high",
                        "Brake shoe quick wear",
                        "Disc pad quick wear"
                    ]
                }
            ],
            "Front Brake tight": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever play tight",
                        "hard to apply brake"
                    ]
                }
            ],
            "Rear brake noise": [
                {
                    "question": "When this happening?",
                    "options": [
                        "Moring time only",
                        "All time brake noise"
                    ]
                }
            ],
            "Rear brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Pedal not return",
                        "Lever play loose",
                        "Stopping distance is high",
                        "Brake shoe quick wear",
                        "Disc pad quick wear"
                    ]
                }
            ],
            "Rear brake tight": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever play tight",
                        "hard to apply brake"
                    ]
                }
            ],
            "ABS Not working": [
                {
                    "question": "Where?",
                    "options": [
                        "Front",
                        "Rear"
                    ]
                },
                {
                    "question": "Any oil leakage in cylinder?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                }
            ]
        }
    },
    "Cable issues": {
        "level2": [
            "Clutch cable",
            "Brake cable",
            "Speedo cable"
        ],
        "probes": {
            "Clutch cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ],
            "Brake cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ],
            "Speedo cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Chain issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Chain noise",
                    "Chain loose",
                    "Chain Tight"
                ]
            }
        ]
    },
    "Chain case issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Chain case rust",
                    "Chain case damage",
                    "Chain case broken",
                    "Chain case less life"
                ]
            }
        ]
    },
    "Clutch issues": {
        "level2": [
            "Clutch loose",
            "Clutch Noise",
            "Clutch hard",
            "Clutch life is low"
        ],
        "probes": {
            "Clutch loose": [
                {
                    "question": "Why any specific problem?",
                    "options": [],
                    "openText": true
                }
            ],
            "Clutch Noise": [
                {
                    "question": "At what speed clutch noise is coming?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Clutch hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever Play Low",
                        "Hard to operate clutch lever"
                    ]
                }
            ],
            "Clutch life is low": [
                {
                    "question": "Why it is?",
                    "options": [
                        "Clutch plate wear",
                        "Clutch plate burning"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the clutch?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Electrical issues": {
        "level2": [
            "Speedometer issue",
            "TSL (Indicator)",
            "Head light",
            "Tail lamp not working",
            "Horn",
            "Switch problem",
            "Locks not working"
        ],
        "probes": {
            "Speedometer issue": [
                {
                    "question": "What is the issue in speedometer?",
                    "options": [
                        "Speed is not showing",
                        "Odometer not working",
                        "fuel indication issue",
                        "Water entry in display",
                        "Speedometer display crack",
                        "Neutral indication not working",
                        "Service reminder",
                        "Low Battery symbol display",
                        "Engine warning temperature",
                        "Side stand symbol",
                        "Mode not changing",
                        "Bluetooth not connecting",
                        "MIL glowing",
                        "ABS lamp continously glowing",
                        "Neutral wrong indication",
                        "Gear position wrong indication"
                    ]
                }
            ],
            "TSL (Indicator)": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Beeper Sound not coming",
                        "Light Not working",
                        "water entry",
                        "crack"
                    ]
                },
                {
                    "question": "Which side was the issue?",
                    "options": [
                        "Front LH side",
                        "Front RH side",
                        "Front both side",
                        "Rear LH side",
                        "FRear RH side",
                        "FRear both side"
                    ]
                }
            ],
            "Head light": [
                {
                    "question": "What type of headlight?",
                    "options": [
                        "DC headlamp",
                        "LED headlamp"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Low intensity",
                        "Focus not Ok",
                        "High beam not working",
                        "Low beam not working",
                        "Both high and low beam not working",
                        "Pass by not working",
                        "Water entry in headlamp",
                        "Low headlamp brightness"
                    ]
                }
            ],
            "Tail lamp not working": [
                {
                    "question": "What type of Tail lamp?",
                    "options": [
                        "Bulb",
                        "LED"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "not working",
                        "water entry"
                    ]
                }
            ],
            "Horn": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Not working",
                        "low sound",
                        "change in tone",
                        "intermittent working"
                    ]
                }
            ],
            "Switch problem": [
                {
                    "question": "Which switch was problem?",
                    "options": [
                        "Self start switch",
                        "High or low beam switch",
                        "Pass by switch",
                        "Indicator switch",
                        "Kill switch",
                        "Hazard switch"
                    ]
                }
            ],
            "Locks not working": [
                {
                    "question": "Which lock was issue?",
                    "options": [
                        "Ignition key not working",
                        "Side lock not working",
                        "Fuel tank cap lock not working"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "Hard",
                        "Loose",
                        "Stuckup",
                        "sometimes not working"
                    ]
                }
            ]
        }
    },
    "Engine issues": {
        "level2": [
            "Engine noise",
            "Engine oil leak",
            "Engine Heat",
            "Engine parts rust"
        ],
        "probes": {
            "Engine noise": [
                {
                    "question": "From where noise is coming?",
                    "options": [
                        "Top side",
                        "bottom side",
                        "Unknown"
                    ]
                },
                {
                    "question": "Noise is coming in what speed range?",
                    "options": [
                        "Idling",
                        "constant speed",
                        "or mention the speed range as open text"
                    ]
                },
                {
                    "question": "Noise is coming at any particular gear?",
                    "options": [
                        "1st",
                        "2nd",
                        "3rd",
                        "4th",
                        "5th",
                        "All Gears"
                    ]
                }
            ],
            "Engine oil leak": [
                {
                    "question": "In which location?",
                    "options": [
                        "Cylinder head",
                        "Engine bottom drain hole",
                        "Oil cooler",
                        "clutch side",
                        "Magneto side",
                        "chain sprocket side",
                        "Unknown"
                    ]
                }
            ],
            "Engine Heat": [
                {
                    "question": "Which side are you feeling heat?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both"
                    ]
                },
                {
                    "question": "Can you specify where it is?",
                    "options": [
                        "Foot",
                        "knee",
                        "Thigh",
                        "Seat",
                        "All"
                    ]
                }
            ],
            "Engine parts rust": [
                {
                    "question": "Where is the rust and specify the location name?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Gear issues": {
        "level2": [
            "Gear noise",
            "Gear shifting hard",
            "Not Coming to Neutral",
            "Additional gear required"
        ],
        "probes": {
            "Gear noise": [
                {
                    "question": "When noise is coming?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Gear shifting hard": [
                {
                    "question": "When it is hard?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Not Coming to Neutral": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Stuck up",
                        "indication not showing properly"
                    ]
                }
            ],
            "Additional gear required": [
                {
                    "question": "Why it is required?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Handle Bar issues": {
        "level2": [
            "Handle bar noise",
            "Handle bar loose/ Tight /jam",
            "handle bar bend",
            "Handle Bar shaking",
            "Handle bar vibration"
        ],
        "probes": {
            "Handle bar noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Handle bar loose/ Tight /jam": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "If any specific speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "handle bar bend": [
                {
                    "question": "How?",
                    "options": [
                        "Looks like bend",
                        "Bend after any incident"
                    ]
                },
                {
                    "question": "Is vehicle fall down?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                },
                {
                    "question": "If Yes, when it is?",
                    "options": [
                        "during Running",
                        "Parking"
                    ]
                }
            ],
            "Handle Bar shaking": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Shaking at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Handle bar vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Kicker issues": {
        "level2": [
            "Kicker hard",
            "Kicker oil leakage",
            "Kicker slip",
            "Kicker loose"
        ],
        "probes": {
            "Kicker hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Difficult to kick",
                        "Kick stuck",
                        "Kick not returning"
                    ]
                }
            ],
            "Kicker oil leakage": [],
            "Kicker slip": [],
            "Kicker loose": []
        }
    },
    "Low Mileage": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What mileage are you getting?",
                "options": [
                    "less than 20km",
                    "20-30km",
                    "30-40km",
                    "40-50km",
                    "more than 50km"
                ]
            },
            {
                "question": "What is your average Speed using regularly?",
                "options": [
                    "Less than 50kmph",
                    "50 - 60kmph",
                    "60 - 70kmph",
                    "70 - 80kmph",
                    "more than 80kmph"
                ]
            },
            {
                "question": "What kind of traffic are you mostly using?",
                "options": [
                    "More traffic",
                    "less traffic"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            }
        ]
    },
    "Low Speed": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is top speed are you getting now?",
                "options": [
                    "less than 50kmph",
                    "50-60kmph",
                    "60-70kmph",
                    "70-80kmph",
                    "80-90kmph",
                    "90-100kmph",
                    "morethan 100kmph"
                ]
            },
            {
                "question": "What is the top speed are you Expecting?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Muffler issues": {
        "level2": [
            "Muffler Noise",
            "Muffler smoke more",
            "Muffler Rust"
        ],
        "probes": {
            "Muffler Noise": [
                {
                    "question": "What kind of noise?",
                    "options": [
                        "Muffler Guard rattling",
                        "Misfiring noise",
                        "tone changes",
                        "Others"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Muffler smoke more": [
                {
                    "question": "What kind of smoke?",
                    "options": [
                        "White smoke",
                        "black smoke"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Idling speed",
                        "While running"
                    ]
                }
            ],
            "Muffler Rust": [
                {
                    "question": "Where is the rust and specify the location?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Starting trouble": {
        "level2": [
            "Self start problem",
            "Kick start problem"
        ],
        "probes": {
            "Self start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Taking Many self for starting",
                        "in gear condition",
                        "Not at all starting"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Morning time",
                        "During long parking",
                        "Not starting after driving few km's"
                    ]
                }
            ],
            "Kick start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Takes too many kicks",
                        "Kick hard"
                    ]
                }
            ]
        }
    },
    "Suspension issues": {
        "level2": [
            "Front suspension Noise",
            "Oil leak from front suspension",
            "Front suspension Hard",
            "Front suspension Soft",
            "Oil leak from rear suspension",
            "Rear suspension Hard",
            "Rear suspension Soft",
            "Rear suspension Noise"
        ],
        "probes": {
            "Front suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Oil leak from front suspension": [],
            "Front suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Oil leak from rear suspension": [],
            "Rear suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Vehicle noise": {
        "level2": [
            "Front side noise",
            "Rear side noise"
        ],
        "probes": {
            "Front side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Meter noise",
                        "Front mudguard",
                        "Front panel noise",
                        "Wisor noise",
                        "Headlamp rattling noise",
                        "Floor board",
                        "Lockset noise",
                        "Petrol cap noise",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Kicker noise",
                        "Rear mudguard",
                        "Accessories noise",
                        "Rear panel noise",
                        "Seat noise",
                        "Muffler noise",
                        "gear box",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ]
        }
    },
    "Vibration": {
        "level2": [
            "Front side vibration",
            "Rear side vibration",
            "Foot rest vibration"
        ],
        "probes": {
            "Front side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Wisor Vibration",
                        "Foot rest vibration",
                        "Handle bar",
                        "Speedometer",
                        "Juddering",
                        "Seat vibration",
                        "Tank vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Clutch vibration",
                        "pillion handle vibration",
                        "Muffler vibration",
                        "Saree guard vibration",
                        "Seat vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Foot rest vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Mirror": {
        "level2": [
            "Mirror loose",
            "Mirror vibration",
            "Mirror small size"
        ],
        "probes": {
            "Mirror loose": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                }
            ],
            "Mirror vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Mirror small size": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                },
                {
                    "question": "What is customer expectation?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Wheel / Tyre issues": {
        "level2": [
            "Front wheel noise",
            "Front wheel wobbling",
            "Front tyre skidding",
            "Front tyre weak/less life",
            "Front wheel tight",
            "Front widder tyre required",
            "Rear wheel noise",
            "Rear wheel wobbling",
            "Rear tyre skidding",
            "Rear tyre weak/less life",
            "Rear wheel tight",
            "Rear widder tyre required"
        ],
        "probes": {
            "Front wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Front wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front tyre skidding": [
                {
                    "question": "Skidding at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "50-80",
                        "more than 80 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front wheel tight": [],
            "Front widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ],
            "Rear wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear tyre skidding": [
                {
                    "question": "Skidding at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "50-80",
                        "more than 80 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear wheel tight": [],
            "Rear widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Battery issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is the issue in battery?",
                "options": [
                    "Battery drain quickly",
                    "Battery life is less",
                    "Battery out of warranty"
                ]
            },
            {
                "question": "What is the Life or frequency of change the Battery?",
                "options": [
                    "less than 1000km",
                    "1000-5000km",
                    "5000-10000km",
                    "10000-15000km",
                    "15000-20000km",
                    "more than 20000 kms"
                ]
            },
            {
                "question": "Which brand battery in the vehicle?",
                "options": [
                    "Exide",
                    "Amron",
                    "Amco",
                    "TATA green"
                ]
            }
        ]
    },
    "Jerking issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "In what speed vehicle get jerking?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "If vehicle get Jerking in specific gear?",
                "options": [
                    "Yes",
                    "No"
                ]
            },
            {
                "question": "If previous is yes means, in which gear the vehicle get Jerking?",
                "options": [
                    "1st gear",
                    "2nd gear",
                    "3rd gear",
                    "4th gear",
                    "5th gear"
                ]
            }
        ]
    },
    "Part not available": {
        "level2": [],
        "groupProbes": [
            {
                "question": "Which part not available?",
                "options": [],
                "openText": true
            },
            {
                "question": "In which Location it is not available?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Pick-up problem": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When this Pick-up problem occur, in what speed?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            },
            {
                "question": "What kind of road condition?",
                "options": [
                    "Plain Road",
                    "gradient road"
                ]
            }
        ]
    },
    "Running off": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When is the vehicle getting Running off?",
                "options": [
                    "Slow speed (less than 30 kmph)",
                    "High speed (more than 50 kmph)",
                    "During idle condition",
                    "While Crossing speed breaker",
                    "While De-acceleration",
                    "While applying brake",
                    "While applying clutch"
                ]
            },
            {
                "question": "When it is happening?",
                "options": [
                    "Vehicle running off in morning",
                    "after heating the engine",
                    "any time"
                ]
            },
            {
                "question": "How frequently it is happening?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Throttle / Accelerator issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Accelearator hard",
                    "Accelearator loose",
                    "RPM auto rasing"
                ]
            }
        ]
    },
    "Vehicle body parts issue": {
        "level2": [
            "Low ground clearance",
            "Stand Problem",
            "Paint issue",
            "Panel issue"
        ],
        "probes": {
            "Low ground clearance": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Stand Problem": [
                {
                    "question": "Which stand?",
                    "options": [
                        "Side stand",
                        "center stand"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Loose",
                        "tight",
                        "Returnability"
                    ]
                }
            ],
            "Paint issue": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Paint peel off",
                        "Paint faded",
                        "Paint scratch"
                    ]
                },
                {
                    "question": "Can you specify the location, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Panel issue": [
                {
                    "question": "Which side is the issue?",
                    "options": [
                        "Front",
                        "Rear",
                        "LH side",
                        "RH side"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Fitment gap",
                        "loose fitment",
                        "Alignment problem",
                        "damage",
                        "dent"
                    ]
                }
            ]
        }
    },
    "Fuel related issue": {
        "level2": [
            "Petrol leakage",
            "Low fuel tank capacity"
        ],
        "probes": {
            "Petrol leakage": [
                {
                    "question": "In which Location petrol leakage happening, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Low fuel tank capacity": [
                {
                    "question": "Usually how many Kms are Customer using daily?",
                    "options": [
                        "Lessthan 50kms",
                        "50 - 100kms",
                        "100 - 150kms",
                        "150 - 200kms",
                        "morethan 200kms"
                    ]
                },
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Low Boot space": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of problem?",
                "options": [
                    "Utility box size is small",
                    "No. of utility box is less"
                ]
            },
            {
                "question": "Comparing with which competition model?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Seat issue": {
        "level2": [
            "Wider / Comfortable seat required"
        ],
        "probes": {
            "Wider / Comfortable seat required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        },
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Worn-out quickly",
                    "Tear-off quickly",
                    "Rider seat not comfortable",
                    "Pillion seat not comfortable",
                    "While applying brake seat was slippery"
                ]
            }
        ]
    },
    "Fastner issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Bolt & Nut getting loose frequently",
                    "Screw missing",
                    "Misalignment"
                ]
            }
        ]
    }
};

const HIERARCHY_3W: NpsHierarchy = {
    "Brake issues": {
        "level2": [
            "Hand brake poor",
            "Brake poor"
        ],
        "probes": {
            "Hand brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Hand brake slippage",
                        "not working"
                    ]
                }
            ],
            "Brake poor": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Pedal not return",
                        "Stopping distance is high",
                        "too soft or spongy brake"
                    ]
                },
                {
                    "question": "Any oil leakage in reservoir? Any oil leakage in cylinder?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                }
            ]
        }
    },
    "Cable issues": {
        "level2": [
            "Clutch cable",
            "Brake cable",
            "Speedo cable"
        ],
        "probes": {
            "Clutch cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ],
            "Brake cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ],
            "Speedo cable": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Cable breakage",
                        "less life"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the cable?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Clutch issues": {
        "level2": [
            "Clutch loose",
            "Clutch Noise",
            "Clutch hard",
            "Clutch life is low"
        ],
        "probes": {
            "Clutch loose": [
                {
                    "question": "Why any specific problem?",
                    "options": [],
                    "openText": true
                }
            ],
            "Clutch Noise": [
                {
                    "question": "At what speed clutch noise is coming?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Clutch hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Lever Play Low",
                        "Hard to operate clutch lever"
                    ]
                }
            ],
            "Clutch life is low": [
                {
                    "question": "Why it is?",
                    "options": [
                        "Clutch plate wear",
                        "Clutch plate burning"
                    ]
                },
                {
                    "question": "What is the Life or frequency of change the clutch?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                }
            ]
        }
    },
    "Electrical issues": {
        "level2": [
            "Speedometer issue",
            "TSL (Indicator)",
            "Head light",
            "Tail lamp not working",
            "Horn",
            "Switch problem",
            "Locks not working"
        ],
        "probes": {
            "Speedometer issue": [
                {
                    "question": "What is the issue in speedometer?",
                    "options": [
                        "Speed is not showing",
                        "Odometer not working",
                        "fuel indication issue",
                        "Water entry in display",
                        "Speedometer display crack",
                        "Neutral indication not working"
                    ]
                }
            ],
            "TSL (Indicator)": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Beeper Sound not coming",
                        "Light Not working",
                        "water entry",
                        "crack"
                    ]
                },
                {
                    "question": "Which side was the issue?",
                    "options": [
                        "Front LH side",
                        "Front RH side",
                        "Front both side",
                        "Rear LH side",
                        "FRear RH side",
                        "FRear both side"
                    ]
                }
            ],
            "Head light": [
                {
                    "question": "What type of headlight?",
                    "options": [
                        "DC headlamp"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Low intensity",
                        "Focus not Ok",
                        "High beam not working",
                        "Low beam not working",
                        "Both high and low beam not working",
                        "Pass by not working",
                        "Water entry in headlamp",
                        "Low headlamp brightness"
                    ]
                }
            ],
            "Tail lamp not working": [
                {
                    "question": "What type of Tail lamp?",
                    "options": [
                        "Bulb"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "not working",
                        "water entry"
                    ]
                }
            ],
            "Horn": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Not working",
                        "low sound",
                        "change in tone",
                        "intermittent working"
                    ]
                }
            ],
            "Switch problem": [
                {
                    "question": "Which switch was problem?",
                    "options": [
                        "Self start switch",
                        "High or low beam switch",
                        "Pass by switch",
                        "Indicator switch",
                        "Kill switch",
                        "Hazard switch"
                    ]
                }
            ],
            "Locks not working": [
                {
                    "question": "Which lock was issue?",
                    "options": [
                        "Ignition key not working",
                        "Side lock not working",
                        "Fuel tank cap lock not working"
                    ]
                },
                {
                    "question": "What was the problem?",
                    "options": [
                        "Hard",
                        "Loose",
                        "Stuckup",
                        "sometimes not working"
                    ]
                }
            ]
        }
    },
    "Engine issues": {
        "level2": [
            "Engine oil leak",
            "Engine parts rust"
        ],
        "probes": {
            "Engine oil leak": [
                {
                    "question": "In which location?",
                    "options": [
                        "Cylinder head",
                        "Engine bottom drain hole",
                        "Oil cooler",
                        "clutch side",
                        "Magneto side",
                        "chain sprocket side",
                        "Unknown"
                    ]
                }
            ],
            "Engine parts rust": [
                {
                    "question": "Where is the rust and specify the location name?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Gear issues": {
        "level2": [
            "Gear noise",
            "Gear shifting hard",
            "Not Coming to Neutral",
            "Additional gear required"
        ],
        "probes": {
            "Gear noise": [
                {
                    "question": "When noise is coming?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Gear shifting hard": [
                {
                    "question": "When it is hard?",
                    "options": [
                        "Upshifitng",
                        "Downshifting",
                        "both"
                    ]
                },
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "(If previous answer is Upshifting, ask them in which gear condition as given below?)",
                            "options": [
                                "N-1",
                                "1-2",
                                "2-3",
                                "3-4",
                                "4-5",
                                "All Gears"
                            ]
                        },
                        {
                            "question": "(If previous answer is down shifting, ask them in which gear condition as given below?)",
                            "options": [
                                "1-N",
                                "2-1",
                                "3-2",
                                "4-3",
                                "5-4",
                                "All Gears"
                            ]
                        }
                    ]
                }
            ],
            "Not Coming to Neutral": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Stuck up",
                        "indication not showing properly"
                    ]
                }
            ],
            "Additional gear required": [
                {
                    "question": "Why it is required?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Handle Bar issues": {
        "level2": [
            "Handle bar noise",
            "Handle bar loose/ Tight /jam",
            "handle bar bend",
            "Handle Bar shaking",
            "Handle bar vibration"
        ],
        "probes": {
            "Handle bar noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Handle bar loose/ Tight /jam": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Others"
                    ]
                },
                {
                    "question": "If any specific speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "handle bar bend": [
                {
                    "question": "How?",
                    "options": [
                        "Looks like bend",
                        "Bend after any incident"
                    ]
                },
                {
                    "question": "Is vehicle fall down?",
                    "options": [
                        "Yes",
                        "No"
                    ]
                },
                {
                    "question": "If Yes, when it is?",
                    "options": [
                        "during Running",
                        "Parking"
                    ]
                }
            ],
            "Handle Bar shaking": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Shaking at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                }
            ],
            "Handle bar vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Kicker issues": {
        "level2": [
            "Kicker hard",
            "Kicker slip",
            "Kicker loose"
        ],
        "probes": {
            "Kicker hard": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Difficult to kick",
                        "Kick stuck",
                        "Kick not returning"
                    ]
                }
            ],
            "Kicker slip": [],
            "Kicker loose": []
        }
    },
    "Low Mileage": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What mileage are you getting?",
                "options": [
                    "less than 20km",
                    "20-30km",
                    "30-40km",
                    "40-50km",
                    "more than 50km"
                ]
            },
            {
                "question": "What is your average Speed using regularly?",
                "options": [
                    "Less than 50kmph",
                    "50 - 60kmph",
                    "60 - 70kmph",
                    "70 - 80kmph",
                    "more than 80kmph"
                ]
            },
            {
                "question": "What kind of traffic are you mostly using?",
                "options": [
                    "More traffic",
                    "less traffic"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            }
        ]
    },
    "Low Speed": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is top speed are you getting now?",
                "options": [
                    "less than 50kmph",
                    "50-60kmph",
                    "60-70kmph",
                    "70-80kmph",
                    "80-90kmph",
                    "90-100kmph",
                    "morethan 100kmph"
                ]
            },
            {
                "question": "What is the top speed are you Expecting?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Muffler issues": {
        "level2": [
            "Muffler Noise",
            "Muffler smoke more",
            "Muffler Rust"
        ],
        "probes": {
            "Muffler Noise": [
                {
                    "question": "What kind of noise?",
                    "options": [
                        "Muffler Guard rattling",
                        "Misfiring noise",
                        "tone changes",
                        "Others"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Muffler smoke more": [
                {
                    "question": "What kind of smoke?",
                    "options": [
                        "White smoke",
                        "black smoke"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Idling speed",
                        "While running"
                    ]
                }
            ],
            "Muffler Rust": [
                {
                    "question": "Where is the rust and specify the location?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Starting trouble": {
        "level2": [
            "Self start problem",
            "Kick start problem"
        ],
        "probes": {
            "Self start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Taking Many self for starting",
                        "in gear condition",
                        "Not at all starting"
                    ]
                },
                {
                    "question": "When it is happening?",
                    "options": [
                        "Morning time",
                        "During long parking",
                        "Not starting after driving few km's"
                    ]
                }
            ],
            "Kick start problem": [
                {
                    "question": "What is the issue?",
                    "options": [
                        "Takes too many kicks",
                        "Kick hard"
                    ]
                }
            ]
        }
    },
    "Suspension issues": {
        "level2": [
            "Front suspension Noise",
            "Oil leak from front suspension",
            "Front suspension Hard",
            "Front suspension Soft",
            "Oil leak from rear suspension",
            "Rear suspension Hard",
            "Rear suspension Soft",
            "Rear suspension Noise"
        ],
        "probes": {
            "Front suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Oil leak from front suspension": [],
            "Front suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Oil leak from rear suspension": [],
            "Rear suspension Hard": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Soft": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear suspension Noise": [
                {
                    "question": "When it is happening?",
                    "options": [
                        "Cornering",
                        "Pot holes",
                        "Bumpy roads",
                        "Normal road"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ]
        }
    },
    "Vehicle noise": {
        "level2": [
            "Front side noise",
            "Rear side noise"
        ],
        "probes": {
            "Front side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Meter noise",
                        "Front mudguard",
                        "Front panel noise",
                        "Wisor noise",
                        "Headlamp rattling noise",
                        "Floor board",
                        "Lockset noise",
                        "Petrol cap noise",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side noise": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Kicker noise",
                        "Rear mudguard",
                        "Accessories noise",
                        "Rear panel noise",
                        "Seat noise",
                        "Muffler noise",
                        "gear box",
                        "Customer unable to say"
                    ]
                },
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ]
        }
    },
    "Vibration": {
        "level2": [
            "Front side vibration",
            "Rear side vibration"
        ],
        "probes": {
            "Front side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Wisor Vibration",
                        "Foot rest vibration",
                        "Handle bar",
                        "Speedometer",
                        "Juddering",
                        "Seat vibration",
                        "Tank vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear side vibration": [
                {
                    "question": "Can you specify the location?",
                    "options": [
                        "Clutch vibration",
                        "pillion handle vibration",
                        "Muffler vibration",
                        "Saree guard vibration",
                        "Seat vibration"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ]
        }
    },
    "Mirror": {
        "level2": [
            "Mirror loose",
            "Mirror vibration",
            "Mirror small size"
        ],
        "probes": {
            "Mirror loose": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                }
            ],
            "Mirror vibration": [
                {
                    "question": "In which side?",
                    "options": [
                        "LH side",
                        "RH side",
                        "Both side"
                    ]
                },
                {
                    "question": "Vibration at what speed?",
                    "options": [
                        "Less than 20km",
                        "20 - 40km",
                        "40 - 50km",
                        "50 - 60km",
                        "60 - 70km",
                        "70 - 80km",
                        "morethan 80kms"
                    ]
                }
            ],
            "Mirror small size": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                },
                {
                    "question": "What is customer expectation?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Wheel / Tyre issues": {
        "level2": [
            "Front wheel noise",
            "Front wheel wobbling",
            "Front tyre weak/less life",
            "Front wheel tight",
            "Front widder tyre required",
            "Rear wheel noise",
            "Rear wheel wobbling",
            "Rear tyre weak/less life",
            "Rear wheel tight",
            "Rear widder tyre required"
        ],
        "probes": {
            "Front wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Front wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Front wheel tight": [],
            "Front widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ],
            "Rear wheel noise": [
                {
                    "question": "Noise at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Rear wheel wobbling": [
                {
                    "question": "Wobbling at what speed?",
                    "options": [
                        "less than 25 kmph",
                        "25-50 kmph",
                        "more than 50 kmph"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear tyre weak/less life": [
                {
                    "question": "What is the Life or frequency of change the tyre?",
                    "options": [
                        "less than 1000km",
                        "1000-5000km",
                        "5000-10000km",
                        "10000-15000km",
                        "15000-20000km",
                        "more than 20000 kms"
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                },
                {
                    "question": "How frequently you fill air in tyre?",
                    "options": [
                        "Daily",
                        "4 times a week",
                        "3 times a week",
                        "2 times a week",
                        "Once in a week",
                        "Once in 2 week",
                        "Monthly"
                    ]
                }
            ],
            "Rear wheel tight": [],
            "Rear widder tyre required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Battery issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What is the issue in battery?",
                "options": [
                    "Battery drain quickly",
                    "Battery life is less",
                    "Battery out of warranty"
                ]
            },
            {
                "question": "What is the Life or frequency of change the Battery?",
                "options": [
                    "less than 1000km",
                    "1000-5000km",
                    "5000-10000km",
                    "10000-15000km",
                    "15000-20000km",
                    "more than 20000 kms"
                ]
            },
            {
                "question": "Which brand battery in the vehicle?",
                "options": [
                    "Exide",
                    "Amron",
                    "Amco",
                    "TATA green"
                ]
            }
        ]
    },
    "Jerking issues": {
        "level2": [],
        "groupProbes": [
            {
                "question": "In what speed vehicle get jerking?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "If vehicle get Jerking in specific gear?",
                "options": [
                    "Yes",
                    "No"
                ]
            },
            {
                "question": "If previous is yes means, in which gear the vehicle get Jerking?",
                "options": [
                    "1st gear",
                    "2nd gear",
                    "3rd gear",
                    "4th gear",
                    "5th gear"
                ]
            }
        ]
    },
    "Part not available": {
        "level2": [],
        "groupProbes": [
            {
                "question": "Which part not available?",
                "options": [],
                "openText": true
            },
            {
                "question": "In which Location it is not available?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Pick-up problem": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When this Pick-up problem occur, in what speed?",
                "options": [
                    "less than 20km",
                    "20-40km",
                    "40-60km",
                    "60-80km",
                    "more than 80kmph"
                ]
            },
            {
                "question": "In what kind of condition?",
                "options": [
                    "Cold condition",
                    "hot condition"
                ]
            },
            {
                "question": "Conditional",
                "options": [],
                "conditional": [
                    {
                        "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                        "options": [
                            "1",
                            "2",
                            "more than 2"
                        ]
                    },
                    {
                        "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                        "options": [
                            "less than 50kg",
                            "50 - 100kg",
                            "100 - 150kg",
                            "150 - 200kg",
                            "more than 200kg"
                        ]
                    }
                ]
            },
            {
                "question": "What kind of road condition?",
                "options": [
                    "Plain Road",
                    "gradient road"
                ]
            }
        ]
    },
    "Running off": {
        "level2": [],
        "groupProbes": [
            {
                "question": "When is the vehicle getting Running off?",
                "options": [
                    "Slow speed (less than 30 kmph)",
                    "High speed (more than 50 kmph)",
                    "During idle condition",
                    "While Crossing speed breaker",
                    "While De-acceleration",
                    "While applying brake",
                    "While applying clutch"
                ]
            },
            {
                "question": "When it is happening?",
                "options": [
                    "Vehicle running off in morning",
                    "after heating the engine",
                    "any time"
                ]
            },
            {
                "question": "How frequently it is happening?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Throttle / Accelerator issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Accelearator hard",
                    "Accelearator loose",
                    "RPM auto rasing"
                ]
            }
        ]
    },
    "Vehicle body parts issue": {
        "level2": [
            "Low ground clearance",
            "Paint issue",
            "Panel issue"
        ],
        "probes": {
            "Low ground clearance": [
                {
                    "question": "Conditional",
                    "options": [],
                    "conditional": [
                        {
                            "question": "If it is using for personal or taxi means, Usually how many passenger will travel?",
                            "options": [
                                "1",
                                "2",
                                "more than 2"
                            ]
                        },
                        {
                            "question": "If it is using for load carring or corgo means, Usually how much Load are you carry?",
                            "options": [
                                "less than 50kg",
                                "50 - 100kg",
                                "100 - 150kg",
                                "150 - 200kg",
                                "more than 200kg"
                            ]
                        }
                    ]
                },
                {
                    "question": "What kind of road condition?",
                    "options": [
                        "Rough road",
                        "plain road"
                    ]
                }
            ],
            "Paint issue": [
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Paint peel off",
                        "Paint faded",
                        "Paint scratch"
                    ]
                },
                {
                    "question": "Can you specify the location, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Panel issue": [
                {
                    "question": "Which side is the issue?",
                    "options": [
                        "Front",
                        "Rear",
                        "LH side",
                        "RH side"
                    ]
                },
                {
                    "question": "What kind of issue?",
                    "options": [
                        "Fitment gap",
                        "loose fitment",
                        "Alignment problem",
                        "damage",
                        "dent"
                    ]
                }
            ]
        }
    },
    "Fuel related issue": {
        "level2": [
            "Petrol leakage",
            "Low fuel tank capacity"
        ],
        "probes": {
            "Petrol leakage": [
                {
                    "question": "In which Location petrol leakage happening, where it is?",
                    "options": [],
                    "openText": true
                }
            ],
            "Low fuel tank capacity": [
                {
                    "question": "Usually how many Kms are Customer using daily?",
                    "options": [
                        "Lessthan 50kms",
                        "50 - 100kms",
                        "100 - 150kms",
                        "150 - 200kms",
                        "morethan 200kms"
                    ]
                },
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        }
    },
    "Low Boot space": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of problem?",
                "options": [
                    "Utility box size is small",
                    "No. of utility box is less"
                ]
            },
            {
                "question": "Comparing with which competition model?",
                "options": [],
                "openText": true
            }
        ]
    },
    "Seat issue": {
        "level2": [
            "Wider / Comfortable seat required"
        ],
        "probes": {
            "Wider / Comfortable seat required": [
                {
                    "question": "Comparing with which competition model?",
                    "options": [],
                    "openText": true
                }
            ]
        },
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Worn-out quickly",
                    "Tear-off quickly",
                    "Rider seat not comfortable",
                    "Pillion seat not comfortable",
                    "While applying brake seat was slippery"
                ]
            }
        ]
    },
    "Vehicle Pulling problem": {
        "level2": [],
        "groupProbes": [
            {
                "question": "In which side?",
                "options": [
                    "LH side",
                    "RH side",
                    "Both side"
                ]
            },
            {
                "question": "Pulling at what speed?",
                "options": [
                    "less than 25 kmph",
                    "25-50 kmph",
                    "more than 50 kmph"
                ]
            }
        ]
    },
    "Roof top (soft top) issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Worn-out quickly",
                    "Tear-off quickly",
                    "less life"
                ]
            },
            {
                "question": "Where it is worn-out or tear-off quickly,in which location?",
                "options": [
                    "Front portion",
                    "Middle portion",
                    "Rear portion"
                ]
            },
            {
                "question": "What is the Life or frequency of change the Roof top(soft top)?",
                "options": [
                    "less than 1month",
                    "1-3 months",
                    "3-6 months",
                    "more than 6 months"
                ]
            }
        ]
    },
    "Wiper problem": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of problem?",
                "options": [
                    "Wiper blade rubber easily worn-out",
                    "Wiper not working"
                ]
            },
            {
                "question": "What is the Life or frequency of change the Wiper blade?",
                "options": [
                    "less than 1month",
                    "1-3 months",
                    "3-6 months",
                    "more than 6 months"
                ]
            }
        ]
    },
    "Fastner issue": {
        "level2": [],
        "groupProbes": [
            {
                "question": "What kind of issue?",
                "options": [
                    "Bolt & Nut getting loose frequently",
                    "Screw missing",
                    "Misalignment"
                ]
            }
        ]
    }
};

export const PRODUCT_NPS_TGW_HIERARCHY: Record<NpsVehicleType, NpsHierarchy> = {
    "2W_SCOOTER": HIERARCHY_2W_SCOOTER,
    "2W_BIKE": HIERARCHY_2W_BIKE,
    "3W": HIERARCHY_3W,
};

/** Returns the NPS hierarchy for the given vehicle type (falls back to 2W bike). */
export const getProductNpsTgwHierarchy = (vehicleType?: string): NpsHierarchy => {
    const key = (vehicleType || "").toUpperCase().replace(/[\s-]+/g, "_");
    if (key in PRODUCT_NPS_TGW_HIERARCHY) return PRODUCT_NPS_TGW_HIERARCHY[key as NpsVehicleType];
    if (key.includes("SCOOTER")) return PRODUCT_NPS_TGW_HIERARCHY["2W_SCOOTER"];
    if (key.includes("3W") || key.includes("THREE")) return PRODUCT_NPS_TGW_HIERARCHY["3W"];
    return PRODUCT_NPS_TGW_HIERARCHY["2W_BIKE"];
};