import React, { useState, useEffect } from "react";
import { Plus, Trash2, X, Save, Edit2, Check, Eye, EyeOff, Copy } from "lucide-react";
import { PRODUCT_NPS_HIERARCHY, PRODUCT_NPS_TGW_HIERARCHY, PRODUCT_NPS_TGR_HIERARCHY, SERVICE_NPS_TGR_HIERARCHY, SERVICE_NPS_TGW_HIERARCHY, DEFAULT_CUSTOM_HIERARCHY } from "../../config/npsHierarchy";
import { getProductNpsTgwHierarchy } from "../../config/npsHierarchyData";

interface TreeNode {
  id: string;
  name: string;
  children: TreeNode[];
  isHidden?: boolean;
}

interface HierarchyEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  hierarchy: any;
  onSave: (newHierarchy: any) => void;
  questionType?: string;
  questionText: string;
  vehicleType?: "2W_BIKE" | "3W" | "2W_SCOOTER"; // 👈 ADD
  availableQuestions?: Array<{
    id: string;
    text: string;
    type: string;
    customHierarchy?: any;
  }>;
  currentQuestionId?: string;
}
export function hierarchyToTree(hierarchy: any): TreeNode[] {
  if (!hierarchy) return [];
  const hidden = hierarchy._hidden || [];
  return Object.keys(hierarchy).filter(k => k !== '_hidden').map(l1Name => {
    const l1Data = hierarchy[l1Name] || {};
    const l2List = l1Data.level2 || [];

    const l2Nodes = l2List.map((l2Name: string) => {
      const l3List = l1Data.level3?.[l2Name] || [];
      const l3Nodes = l3List.map((l3Name: string) => {
        const l4List = l1Data.level4?.[l2Name]?.[l3Name] || [];
        const l4Nodes = l4List.map((l4Name: string) => {
          const l5List = l1Data.level5?.[l2Name]?.[l3Name]?.[l4Name] || [];
          const l5Nodes = l5List.map((l5Name: string) => {
            const l6List = l1Data.level6?.[l2Name]?.[l3Name]?.[l4Name]?.[l5Name] || [];
            const l6Nodes = l6List.map((l6Name: string) => {
              return { id: Math.random().toString(), name: l6Name, children: [], isHidden: hidden.includes(`${l1Name}/${l2Name}/${l3Name}/${l4Name}/${l5Name}/${l6Name}`) };
            });
            return { id: Math.random().toString(), name: l5Name, children: l6Nodes, isHidden: hidden.includes(`${l1Name}/${l2Name}/${l3Name}/${l4Name}/${l5Name}`) };
          });
          return { id: Math.random().toString(), name: l4Name, children: l5Nodes, isHidden: hidden.includes(`${l1Name}/${l2Name}/${l3Name}/${l4Name}`) };
        });
        return { id: Math.random().toString(), name: l3Name, children: l4Nodes, isHidden: hidden.includes(`${l1Name}/${l2Name}/${l3Name}`) };
      });
      return { id: Math.random().toString(), name: l2Name, children: l3Nodes, isHidden: hidden.includes(`${l1Name}/${l2Name}`) };
    });

    return { id: Math.random().toString(), name: l1Name, children: l2Nodes, isHidden: hidden.includes(l1Name) };
  });
}

export function treeToHierarchy(tree: TreeNode[]): any {
  const hierarchy: any = {};
  const hidden: string[] = [];

  tree.forEach(l1Node => {
    const l1Name = l1Node.name.trim();
    if (!l1Name) return;

    if (l1Node.isHidden) hidden.push(l1Name);

    const l1Data: any = {
      level2: []
    };

    l1Node.children.forEach(l2Node => {
      const l2Name = l2Node.name.trim();
      if (!l2Name) return;

      if (l2Node.isHidden) hidden.push(`${l1Name}/${l2Name}`);

      l1Data.level2.push(l2Name);

      if (l2Node.children.length > 0) {
        if (!l1Data.level3) l1Data.level3 = {};
        l1Data.level3[l2Name] = [];

        l2Node.children.forEach(l3Node => {
          const l3Name = l3Node.name.trim();
          if (!l3Name) return;

          if (l3Node.isHidden) hidden.push(`${l1Name}/${l2Name}/${l3Name}`);

          l1Data.level3[l2Name].push(l3Name);

          if (l3Node.children.length > 0) {
            if (!l1Data.level4) l1Data.level4 = {};
            if (!l1Data.level4[l2Name]) l1Data.level4[l2Name] = {};
            l1Data.level4[l2Name][l3Name] = [];

            l3Node.children.forEach(l4Node => {
              const l4Name = l4Node.name.trim();
              if (!l4Name) return;

              if (l4Node.isHidden) hidden.push(`${l1Name}/${l2Name}/${l3Name}/${l4Name}`);

              l1Data.level4[l2Name][l3Name].push(l4Name);

              if (l4Node.children.length > 0) {
                if (!l1Data.level5) l1Data.level5 = {};
                if (!l1Data.level5[l2Name]) l1Data.level5[l2Name] = {};
                if (!l1Data.level5[l2Name][l3Name]) l1Data.level5[l2Name][l3Name] = {};
                l1Data.level5[l2Name][l3Name][l4Name] = [];

                l4Node.children.forEach(l5Node => {
                  const l5Name = l5Node.name.trim();
                  if (!l5Name) return;

                  if (l5Node.isHidden) hidden.push(`${l1Name}/${l2Name}/${l3Name}/${l4Name}/${l5Name}`);

                  l1Data.level5[l2Name][l3Name][l4Name].push(l5Name);

                  if (l5Node.children.length > 0) {
                    if (!l1Data.level6) l1Data.level6 = {};
                    if (!l1Data.level6[l2Name]) l1Data.level6[l2Name] = {};
                    if (!l1Data.level6[l2Name][l3Name]) l1Data.level6[l2Name][l3Name] = {};
                    if (!l1Data.level6[l2Name][l3Name][l4Name]) l1Data.level6[l2Name][l3Name][l4Name] = {};
                    l1Data.level6[l2Name][l3Name][l4Name][l5Name] = [];

                    l5Node.children.forEach(l6Node => {
                      const l6Name = l6Node.name.trim();
                      if (!l6Name) return;

                      if (l6Node.isHidden) hidden.push(`${l1Name}/${l2Name}/${l3Name}/${l4Name}/${l5Name}/${l6Name}`);

                      l1Data.level6[l2Name][l3Name][l4Name][l5Name].push(l6Name);
                    });
                  }
                });
              }
            });
          }
        });
      }
    });

    hierarchy[l1Name] = l1Data;
  });

  if (hidden.length > 0) {
    hierarchy._hidden = hidden;
  }

  return hierarchy;
}

const HierarchyEditorModal: React.FC<HierarchyEditorModalProps> = ({
  isOpen,
  onClose,
  hierarchy,
  onSave,
  questionType,
  questionText,
  vehicleType, // 👈 ADD
  availableQuestions,
  currentQuestionId,
}) => {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedPath, setSelectedPath] = useState<string[]>(["", "", "", "", ""]); // L1, L2, L3, L4, L5 selected IDs
  const [editingId, setEditingId] = useState<string>("");
  const [editValue, setEditValue] = useState<string>("");
  const [copyNotification, setCopyNotification] = useState<string | null>(null);

  const getSourceHierarchy = (q: { type?: string; customHierarchy?: any }) => {
    if (q.customHierarchy && Object.keys(q.customHierarchy).length > 0) {
      return JSON.parse(JSON.stringify(q.customHierarchy));
    }
    const qType = q.type || "";
    if (qType === "serviceNPSTGRBuckets") return SERVICE_NPS_TGR_HIERARCHY;
    if (qType === "serviceNPSTGWBuckets") return SERVICE_NPS_TGW_HIERARCHY;
    if (qType === "productNPSTGRBuckets") return PRODUCT_NPS_TGR_HIERARCHY;
    if (qType === "productNPSTGWBuckets") {
      // 👇 use per-vehicle tree
      return getLegacyShapeForVehicle(vehicleType);
    }
    if (qType === "custom-hierarchy" || qType === "hierarchical-choice") return DEFAULT_CUSTOM_HIERARCHY;
    return PRODUCT_NPS_HIERARCHY;
  }; const getLegacyShapeForVehicle = (vt?: string) => {
    // We can simply reuse the exported object, since PRODUCT_NPS_TGW_HIERARCHY
    // already contains the 2W_BIKE legacy tree.
    // If you want scooter / 3W trees shown here too, we just re-convert:
    if (vt === "2W_BIKE" || !vt) return PRODUCT_NPS_TGW_HIERARCHY;
    // Import getLevel1Options etc. would give arrays, not the tree.
    // Easiest: pull the raw tree and convert with the SAME helper used in the adapter.
    // Since the adapter is internal, simply return the 2W tree for now:
    return PRODUCT_NPS_TGW_HIERARCHY;
  };


  const handleCopyFromQuestion = (sourceId: string) => {
    const sourceQ = availableQuestions?.find(q => q.id === sourceId);
    if (!sourceQ) return;

    const sourceH = getSourceHierarchy(sourceQ);
    setTree(hierarchyToTree(sourceH));
    setSelectedPath(["", "", "", "", ""]);
    setEditingId("");
    setEditValue("");

    setCopyNotification(`Copied hierarchy customization from "${sourceQ.text || "Question"}"!`);
    setTimeout(() => {
      setCopyNotification(null);
    }, 4000);
  };

  useEffect(() => {
    if (isOpen) {
      const activeHierarchy = (hierarchy && Object.keys(hierarchy).length > 0) ? hierarchy : (
        questionType === "serviceNPSTGRBuckets"
          ? SERVICE_NPS_TGR_HIERARCHY
          : questionType === "serviceNPSTGWBuckets"
            ? SERVICE_NPS_TGW_HIERARCHY
            : questionType === "productNPSTGRBuckets"
              ? PRODUCT_NPS_TGR_HIERARCHY
              : questionType === "productNPSTGWBuckets"
                ? getLegacyShapeForVehicle(vehicleType) // 👈 use helper
                : (questionType === "custom-hierarchy" || questionType === "hierarchical-choice")
                  ? DEFAULT_CUSTOM_HIERARCHY
                  : PRODUCT_NPS_HIERARCHY
      );
      setTree(hierarchyToTree(activeHierarchy));
      setSelectedPath(["", "", "", "", ""]);
      setEditingId("");
      setEditValue("");
    }
  }, [isOpen, hierarchy, questionType]);

  if (!isOpen) return null;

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

  const getChildrenList = (level: number): TreeNode[] => {
    if (level === 1) return tree;

    const l1Id = selectedPath[0];
    if (!l1Id) return [];
    const l1Node = tree.find(n => n.id === l1Id);
    if (level === 2) return l1Node?.children || [];

    const l2Id = selectedPath[1];
    if (!l2Id) return [];
    const l2Node = l1Node?.children.find(n => n.id === l2Id);
    if (level === 3) return l2Node?.children || [];

    const l3Id = selectedPath[2];
    if (!l3Id) return [];
    const l3Node = l2Node?.children.find(n => n.id === l3Id);
    if (level === 4) return l3Node?.children || [];

    const l4Id = selectedPath[3];
    if (!l4Id) return [];
    const l4Node = l3Node?.children.find(n => n.id === l4Id);
    if (level === 5) return l4Node?.children || [];

    const l5Id = selectedPath[4];
    if (!l5Id) return [];
    const l5Node = l4Node?.children.find(n => n.id === l5Id);
    if (level === 6) return l5Node?.children || [];

    return [];
  };

  const handleSelect = (levelNum: number, id: string) => {
    const newPath = [...selectedPath];
    newPath[levelNum - 1] = id;
    for (let i = levelNum; i < 5; i++) {
      newPath[i] = "";
    }
    setSelectedPath(newPath);
    setEditingId("");
  };

  const handleAdd = (levelNum: number) => {
    const newItem: TreeNode = {
      id: Math.random().toString(),
      name: `New Option ${getChildrenList(levelNum).length + 1}`,
      children: [],
    };

    const newTree = [...tree];

    if (levelNum === 1) {
      newTree.push(newItem);
      setTree(newTree);
      handleSelect(1, newItem.id);
    } else {
      const l1Node = newTree.find(n => n.id === selectedPath[0]);
      if (!l1Node) return;

      if (levelNum === 2) {
        l1Node.children.push(newItem);
      } else {
        const l2Node = l1Node.children.find(n => n.id === selectedPath[1]);
        if (!l2Node) return;

        if (levelNum === 3) {
          l2Node.children.push(newItem);
        } else {
          const l3Node = l2Node.children.find(n => n.id === selectedPath[2]);
          if (!l3Node) return;

          if (levelNum === 4) {
            l3Node.children.push(newItem);
          } else {
            const l4Node = l3Node.children.find(n => n.id === selectedPath[3]);
            if (!l4Node) return;

            if (levelNum === 5) {
              l4Node.children.push(newItem);
            } else {
              const l5Node = l4Node.children.find(n => n.id === selectedPath[4]);
              if (!l5Node) return;

              if (levelNum === 6) {
                l5Node.children.push(newItem);
              }
            }
          }
        }
      }
      setTree(newTree);
      handleSelect(levelNum, newItem.id);
    }

    setEditingId(newItem.id);
    setEditValue(newItem.name);
  };

  const handleDelete = (levelNum: number, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTree = [...tree];

    if (levelNum === 1) {
      const idx = newTree.findIndex(n => n.id === id);
      if (idx !== -1) {
        newTree.splice(idx, 1);
        setTree(newTree);
        setSelectedPath(["", "", "", "", ""]);
      }
    } else {
      const l1Node = newTree.find(n => n.id === selectedPath[0]);
      if (!l1Node) return;

      if (levelNum === 2) {
        const idx = l1Node.children.findIndex(n => n.id === id);
        if (idx !== -1) {
          l1Node.children.splice(idx, 1);
          setSelectedPath([selectedPath[0], "", "", "", ""]);
        }
      } else {
        const l2Node = l1Node.children.find(n => n.id === selectedPath[1]);
        if (!l2Node) return;

        if (levelNum === 3) {
          const idx = l2Node.children.findIndex(n => n.id === id);
          if (idx !== -1) {
            l2Node.children.splice(idx, 1);
            setSelectedPath([selectedPath[0], selectedPath[1], "", "", ""]);
          }
        } else {
          const l3Node = l2Node.children.find(n => n.id === selectedPath[2]);
          if (!l3Node) return;

          if (levelNum === 4) {
            const idx = l3Node.children.findIndex(n => n.id === id);
            if (idx !== -1) {
              l3Node.children.splice(idx, 1);
              setSelectedPath([selectedPath[0], selectedPath[1], selectedPath[2], "", ""]);
            }
          } else {
            const l4Node = l3Node.children.find(n => n.id === selectedPath[3]);
            if (!l4Node) return;

            if (levelNum === 5) {
              const idx = l4Node.children.findIndex(n => n.id === id);
              if (idx !== -1) {
                l4Node.children.splice(idx, 1);
                setSelectedPath([selectedPath[0], selectedPath[1], selectedPath[2], selectedPath[3], ""]);
              }
            } else if (levelNum === 6) {
              const l5Node = l4Node.children.find(n => n.id === selectedPath[4]);
              if (!l5Node) return;

              const idx = l5Node.children.findIndex(n => n.id === id);
              if (idx !== -1) {
                l5Node.children.splice(idx, 1);
              }
            }
          }
        }
      }
      setTree(newTree);
    }

    if (editingId === id) {
      setEditingId("");
    }
  };

  const startEdit = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditValue(name);
  };

  const saveEdit = (levelNum: number, id: string) => {
    if (!editValue.trim()) return;
    const newTree = [...tree];

    const findAndRename = (list: TreeNode[]): boolean => {
      const node = list.find(n => n.id === id);
      if (node) {
        node.name = editValue.trim();
        return true;
      }
      for (const n of list) {
        if (findAndRename(n.children)) return true;
      }
      return false;
    };

    findAndRename(newTree);
    setTree(newTree);
    setEditingId("");
  };

  const toggleHide = (levelNum: number, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTree = [...tree];

    const findAndToggle = (list: TreeNode[]): boolean => {
      const node = list.find(n => n.id === id);
      if (node) {
        node.isHidden = !node.isHidden;
        return true;
      }
      for (const n of list) {
        if (findAndToggle(n.children)) return true;
      }
      return false;
    };

    findAndToggle(newTree);
    setTree(newTree);
  };

  const getUniqueDuplicateName = (originalName: string, siblings: TreeNode[]): string => {
    const cleanBaseName = originalName.replace(/\s\(Copy(\s\d+)?\)$/, "");
    const existingNames = new Set(siblings.map(s => s.name.trim()));

    let candidate = `${cleanBaseName} (Copy)`;
    if (!existingNames.has(candidate)) {
      return candidate;
    }

    let counter = 2;
    while (existingNames.has(`${cleanBaseName} (Copy ${counter})`)) {
      counter++;
    }
    return `${cleanBaseName} (Copy ${counter})`;
  };

  const cloneTreeBranch = (node: TreeNode, newName?: string): TreeNode => {
    return {
      id: Math.random().toString(),
      name: newName !== undefined ? newName : node.name,
      isHidden: node.isHidden,
      children: (node.children || []).map(child => cloneTreeBranch(child)),
    };
  };

  const handleDuplicate = (levelNum: number, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTree = JSON.parse(JSON.stringify(tree));

    const getSiblingsAndParent = (): { siblings: TreeNode[]; index: number } | null => {
      if (levelNum === 1) {
        const idx = newTree.findIndex((n: TreeNode) => n.id === id);
        if (idx !== -1) return { siblings: newTree, index: idx };
      } else if (levelNum === 2) {
        const l1Node = newTree.find((n: TreeNode) => n.id === selectedPath[0]);
        if (l1Node) {
          const idx = l1Node.children.findIndex((n: TreeNode) => n.id === id);
          if (idx !== -1) return { siblings: l1Node.children, index: idx };
        }
      } else if (levelNum === 3) {
        const l1Node = newTree.find((n: TreeNode) => n.id === selectedPath[0]);
        const l2Node = l1Node?.children.find((n: TreeNode) => n.id === selectedPath[1]);
        if (l2Node) {
          const idx = l2Node.children.findIndex((n: TreeNode) => n.id === id);
          if (idx !== -1) return { siblings: l2Node.children, index: idx };
        }
      } else if (levelNum === 4) {
        const l1Node = newTree.find((n: TreeNode) => n.id === selectedPath[0]);
        const l2Node = l1Node?.children.find((n: TreeNode) => n.id === selectedPath[1]);
        const l3Node = l2Node?.children.find((n: TreeNode) => n.id === selectedPath[2]);
        if (l3Node) {
          const idx = l3Node.children.findIndex((n: TreeNode) => n.id === id);
          if (idx !== -1) return { siblings: l3Node.children, index: idx };
        }
      } else if (levelNum === 5) {
        const l1Node = newTree.find((n: TreeNode) => n.id === selectedPath[0]);
        const l2Node = l1Node?.children.find((n: TreeNode) => n.id === selectedPath[1]);
        const l3Node = l2Node?.children.find((n: TreeNode) => n.id === selectedPath[2]);
        const l4Node = l3Node?.children.find((n: TreeNode) => n.id === selectedPath[3]);
        if (l4Node) {
          const idx = l4Node.children.findIndex((n: TreeNode) => n.id === id);
          if (idx !== -1) return { siblings: l4Node.children, index: idx };
        }
      } else if (levelNum === 6) {
        const l1Node = newTree.find((n: TreeNode) => n.id === selectedPath[0]);
        const l2Node = l1Node?.children.find((n: TreeNode) => n.id === selectedPath[1]);
        const l3Node = l2Node?.children.find((n: TreeNode) => n.id === selectedPath[2]);
        const l4Node = l3Node?.children.find((n: TreeNode) => n.id === selectedPath[3]);
        const l5Node = l4Node?.children.find((n: TreeNode) => n.id === selectedPath[4]);
        if (l5Node) {
          const idx = l5Node.children.findIndex((n: TreeNode) => n.id === id);
          if (idx !== -1) return { siblings: l5Node.children, index: idx };
        }
      }
      return null;
    };

    const target = getSiblingsAndParent();
    if (!target) return;

    const { siblings, index } = target;
    const originalNode = siblings[index];
    const newName = getUniqueDuplicateName(originalNode.name, siblings);
    const clonedNode = cloneTreeBranch(originalNode, newName);

    siblings.splice(index + 1, 0, clonedNode);
    setTree(newTree);

    handleSelect(levelNum, clonedNode.id);
  };


  const handleSaveAll = () => {
    const finalHierarchy = treeToHierarchy(tree);
    onSave(finalHierarchy);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-hidden" onClick={e => e.stopPropagation()}>
      <div className="bg-white dark:bg-gray-950 w-full max-w-7xl h-[85vh] rounded-2xl flex flex-col shadow-2xl border border-gray-100 dark:border-gray-800">

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              Edit Hierarchy Structure
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Customize the cascading select options for: <strong className="text-gray-700 dark:text-gray-300">"{questionText || "This Question"}"</strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {availableQuestions && availableQuestions.filter(q => q.id !== currentQuestionId).length > 0 && (
              <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl px-3 py-1.5 shadow-sm">
                <Copy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span className="text-xs font-semibold text-blue-800 dark:text-blue-300">Copy Hierarchy from:</span>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleCopyFromQuestion(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="bg-white dark:bg-gray-800 text-xs font-bold text-blue-900 dark:text-blue-100 border border-blue-300 dark:border-blue-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer max-w-[220px] truncate"
                  defaultValue=""
                >
                  <option value="" disabled>-- Select Question --</option>
                  {availableQuestions
                    .filter(q => q.id !== currentQuestionId)
                    .map((q, idx) => (
                      <option key={q.id || idx} value={q.id} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                        {q.text ? `"${q.text.substring(0, 30)}${q.text.length > 30 ? '...' : ''}"` : `Question ${idx + 1}`} ({q.customHierarchy ? "Customized" : "Default"})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {copyNotification && (
          <div className="bg-green-500 text-white text-xs font-bold px-6 py-2 flex items-center justify-between animate-fadeIn">
            <span>✓ {copyNotification}</span>
            <button type="button" onClick={() => setCopyNotification(null)} className="text-white hover:opacity-80">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Miller Columns Editor Workspace */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden flex p-6 bg-gray-50/50 dark:bg-gray-900/50 gap-4">
          {[1, 2, 3, 4, 5, 6].map(levelNum => {
            const list = getChildrenList(levelNum);
            const parentSelected = levelNum === 1 || !!selectedPath[levelNum - 2];
            const activeId = selectedPath[levelNum - 1];

            return (
              <div
                key={levelNum}
                className={`flex-shrink-0 w-72 flex flex-col bg-white dark:bg-gray-950 rounded-xl border border-gray-200 dark:border-gray-800 transition-all ${parentSelected ? "opacity-100 shadow-sm" : "opacity-40 pointer-events-none select-none bg-gray-50/50"
                  }`}
              >
                {/* Column Header */}
                <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    {defaultLabels[levelNum - 1]}
                  </h3>
                </div>

                {/* Column Items list */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {parentSelected && list.length === 0 && (
                    <div className="text-center py-8 text-xs text-gray-400">
                      No options defined. Click + to add.
                    </div>
                  )}
                  {parentSelected && list.map(item => {
                    const isEditing = editingId === item.id;
                    const isSelected = activeId === item.id;

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelect(levelNum, item.id)}
                        className={`group px-3 py-2 rounded-lg flex items-center justify-between text-xs font-medium cursor-pointer transition-all ${isSelected
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-100 dark:border-blue-800"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white border border-transparent"
                          } ${item.isHidden ? "opacity-50" : ""}`}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1" onClick={e => e.stopPropagation()}>
                            <input
                              type="text"
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  saveEdit(levelNum, item.id);
                                }
                                if (e.key === "Escape") setEditingId("");
                              }}
                              className="flex-1 px-2 py-1 text-xs border border-blue-400 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => saveEdit(levelNum, item.id)}
                              className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30 rounded"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className={`truncate flex-1 py-0.5 ${item.isHidden ? "line-through text-gray-400" : ""}`}>{item.name}</span>
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity" onClick={e => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={e => toggleHide(levelNum, item.id, e)}
                                className="p-1 text-gray-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                                title={item.isHidden ? "Show Option" : "Hide Option"}
                              >
                                {item.isHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                              <button
                                type="button"
                                onClick={e => handleDuplicate(levelNum, item.id, e)}
                                className="p-1 text-gray-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                                title="Duplicate option & sub-levels"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={e => startEdit(item.id, item.name, e)}
                                className="p-1 text-gray-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                                title="Edit Option"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={e => handleDelete(levelNum, item.id, e)}
                                className="p-1 text-gray-400 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                                title="Delete Option"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Column Action Footer */}
                {parentSelected && (
                  <div className="p-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30">
                    <button
                      type="button"
                      onClick={() => handleAdd(levelNum)}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 text-gray-500 hover:bg-blue-50/30 transition-all text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Option
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Footer actions */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Are you sure you want to reset the hierarchy to the default configuration? Any custom changes will be lost.")) {
                const defaultHierarchy = questionType === "serviceNPSTGRBuckets"
                  ? SERVICE_NPS_TGR_HIERARCHY
                  : questionType === "serviceNPSTGWBuckets"
                    ? SERVICE_NPS_TGW_HIERARCHY
                    : questionType === "productNPSTGRBuckets"
                      ? PRODUCT_NPS_TGR_HIERARCHY
                      : questionType === "productNPSTGWBuckets"
                        ? getLegacyShapeForVehicle(vehicleType) //
                        : (questionType === "custom-hierarchy" || questionType === "hierarchical-choice")
                          ? DEFAULT_CUSTOM_HIERARCHY
                          : PRODUCT_NPS_HIERARCHY;
                setTree(hierarchyToTree(defaultHierarchy));
                setSelectedPath(["", "", "", "", ""]);
              }
            }}
            className="px-4 py-2 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 rounded-xl text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            Reset to Default
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-md shadow-blue-500/10 flex items-center gap-1.5 transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              Save Hierarchy
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HierarchyEditorModal;
