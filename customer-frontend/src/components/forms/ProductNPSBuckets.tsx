import React, { useState, useEffect } from "react";
import {
  getLevel1Options,
  getLevel2Options,
  getLevel3Options,
  getLevel4Options,
  getLevel5Options,
  getLevel6Options,
} from "../../config/npsHierarchy";
import SearchSelect from "../QuestionTypes/SearchSelect";
import { Layers } from "lucide-react";

interface ProductNPSBucketsProps {
  value: any;
  onChange: (value: any) => void;
  disabled?: boolean;
  questionType?: string;
  customHierarchy?: any;
  vehicleType?: string;
}

const ProductNPSBuckets: React.FC<ProductNPSBucketsProps> = ({
  value,
  onChange,
  disabled,
  questionType = "productNPSTGWBuckets",
  customHierarchy,
  vehicleType,
}) => {
  const [selections, setSelections] = useState({
    level1: value?.level1 || "",
    level2: value?.level2 || "",
    level3: value?.level3 || "",
    level4: value?.level4 || "",
    level5: value?.level5 || "",
    level6: value?.level6 || "",
  });

  useEffect(() => {
    if (value) {
      setSelections({
        level1: value.level1 || "",
        level2: value.level2 || "",
        level3: value.level3 || "",
        level4: value.level4 || "",
        level5: value.level5 || "",
        level6: value.level6 || "",
      });
    }
  }, [value]);

  console.error(
    "🎯🎯🎯 [PNB] RENDER",
    "\nvehicleType =", vehicleType,
    "\nquestionType =", questionType,
    "\nhasCustom =", !!(customHierarchy && Object.keys(customHierarchy).length > 0),
    "\ncustomKeys =", customHierarchy ? Object.keys(customHierarchy).slice(0, 3) : null,
    "\nL1 =", getLevel1Options(customHierarchy, questionType, vehicleType)
  );
  console.log(
    "🎯 [PNB] vehicleType =", JSON.stringify(vehicleType),
    "| questionType =", JSON.stringify(questionType),
    "| hasCustom =", !!(customHierarchy && Object.keys(customHierarchy).length > 0),
    "| L1 =", JSON.stringify(getLevel1Options(customHierarchy, questionType, vehicleType))
  );

  const handleLevelChange = (level: string, newValue: string | string[]) => {
    const val = Array.isArray(newValue) ? newValue[0] : newValue;
    const newSelections = { ...selections, [level]: val };

    if (level === "level1") {
      newSelections.level2 = "";
      newSelections.level3 = "";
      newSelections.level4 = "";
      newSelections.level5 = "";
      newSelections.level6 = "";
    } else if (level === "level2") {
      newSelections.level3 = "";
      newSelections.level4 = "";
      newSelections.level5 = "";
      newSelections.level6 = "";
    } else if (level === "level3") {
      newSelections.level4 = "";
      newSelections.level5 = "";
      newSelections.level6 = "";
    } else if (level === "level4") {
      newSelections.level5 = "";
      newSelections.level6 = "";
    } else if (level === "level5") {
      newSelections.level6 = "";
    }

    setSelections(newSelections);
    onChange(newSelections);
  };

  const mapToOptions = (opts: string[]) => opts.map(opt => ({ value: opt, label: opt }));

  const level1Options = mapToOptions(getLevel1Options(customHierarchy, questionType, vehicleType));
  const level2Options = selections.level1 ? mapToOptions(getLevel2Options(selections.level1, customHierarchy, questionType, vehicleType)) : [];
  const level3Options = selections.level1 && selections.level2
    ? mapToOptions(getLevel3Options(selections.level1, selections.level2, customHierarchy, questionType, vehicleType)) : [];
  const level4Options = selections.level1 && selections.level2 && selections.level3
    ? mapToOptions(getLevel4Options(selections.level1, selections.level2, selections.level3, customHierarchy, questionType, vehicleType)) : [];
  const level5Options = selections.level1 && selections.level2 && selections.level3 && selections.level4
    ? mapToOptions(getLevel5Options(selections.level1, selections.level2, selections.level3, selections.level4, customHierarchy, questionType, vehicleType)) : [];
  const level6Options = selections.level1 && selections.level2 && selections.level3 && selections.level4 && selections.level5
    ? mapToOptions(getLevel6Options(selections.level1, selections.level2, selections.level3, selections.level4, selections.level5, customHierarchy, questionType, vehicleType)) : [];

  const isService = questionType?.startsWith("service");
  const isCustom = questionType === "custom-hierarchy" || questionType === "hierarchical-choice";

  const defaultLabels = isCustom
    ? [
      "Level 1 (Main Category)",
      "Level 2 (Sub Option)",
      "Level 3 (Sub Option)",
      "Level 4 (Sub Option)",
      "Level 5 (Sub Option)",
      "Level 6 (Sub Option)"
    ]
    : (questionType === "serviceNPSTGRBuckets" || questionType === "productNPSTGRBuckets")
      ? [
        "Positive driver group (L2)",
        "Sub driver (L3)",
        "L4 Probing Questions",
        "L5 Probing Questions",
        "L6 Probing Questions",
        "L6 Probing Questions"
      ]
      : [
        "Complaint group (L2)",
        "Sub Complaint (L3)",
        "L4 Probing questions",
        "L5 Probing Questions",
        "L6 Probing Questions",
        "L6 Probing Questions"
      ];
  const renderLevel = (
    num: number,
    label: string,
    options: { value: string; label: string }[],
    currentValue: string,
    levelKey: string,
    isVisible: boolean,
    placeholder: string
  ) => {
    if (!isVisible) return null;

    const isSelected = !!currentValue;

    return (
      // FIX: Changed flex-1 to w-full and added min-w-0 to prevent overlap
      <div
        className="w-full min-w-0 p-3 bg-gray-50/50 dark:bg-gray-900/40 rounded-lg border border-gray-200/80 dark:border-gray-800 transition-all duration-300 shadow-sm hover:border-primary-300 dark:hover:border-primary-700"
        style={{ zIndex: 10 - num }}
      >
        <div className="flex items-center gap-1.5 mb-1.5 min-w-0">
          <div className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${isSelected
            ? "bg-primary-600 text-white shadow-sm"
            : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-500"
            }`}>
            {isSelected ? "✓" : num}
          </div>
          {/* FIX: Added break-words instead of truncate to prevent weird cut-offs */}
          <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tight leading-tight break-words">
            {/* Only show L{num} if the label doesn't already contain "(L" */}
            {label.includes("(L") ? label : `L${num}: ${label}`}
          </label>
        </div>

        <div className="w-full min-w-0">
          <SearchSelect
            options={options}
            value={currentValue}
            onChange={(val) => handleLevelChange(levelKey, val)}
            placeholder={placeholder}
            disabled={disabled}
            size="sm"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-950 rounded-xl border border-gray-200 dark:border-gray-800 overflow-visible shadow-sm">
      <div className="bg-gray-50/50 dark:bg-gray-900 px-4 py-2 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-primary-50 dark:bg-primary-900/30 rounded">
              <Layers className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-xs font-bold text-gray-900 dark:text-white leading-none">
              {(questionType || "").toLowerCase().includes("custom") || (questionType || "").toLowerCase().includes("hierarchical")
                ? "Hierarchical Multiple Choice"
                : isService
                  ? "Service Hierarchy"
                  : "Product Hierarchy"}
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Column-wise view
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex flex-wrap gap-3 items-start">

          {renderLevel(1, defaultLabels[0], level1Options, selections.level1, "level1", true, isService ? "Search Primary Driver..." : "Search Primary Group...")}
          {renderLevel(2, defaultLabels[1], level2Options, selections.level2, "level2", !!selections.level1 && level2Options.length > 0, isService ? "Define Sub-driver..." : "Define Sub-complaint...")}
          {renderLevel(3, defaultLabels[2], level3Options, selections.level3, "level3", !!selections.level2 && level3Options.length > 0, "Select Probing Question...")}
          {renderLevel(4, defaultLabels[3], level4Options, selections.level4, "level4", !!selections.level3 && level4Options.length > 0, isService ? "Provide Answer..." : "Provide Initial Answer...")}
          {renderLevel(5, defaultLabels[4], level5Options, selections.level5, "level5", !!selections.level4 && level5Options.length > 0, "Add Secondary Detail...")}
          {renderLevel(6, defaultLabels[5], level6Options, selections.level6, "level6", !!selections.level5 && level6Options.length > 0, "Choose Final Selection...")}
        </div>
      </div>
    </div>
  );
};
export default ProductNPSBuckets;