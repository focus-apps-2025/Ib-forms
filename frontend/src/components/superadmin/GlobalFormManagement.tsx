import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Plus,
  Search,
  Trash2,
  Settings,
  Building2,
  CheckCircle2,
  X,
  Save,
  ChevronRight,
  BarChart3,
  Clock,
  Users,
  TrendingUp,
  Eye,
  Edit2,
  Copy,
  MoreVertical,
  Globe,
  Layers
} from "lucide-react";
import { useNotification } from "../../context/NotificationContext";
import { apiClient } from "../../api/client";
import { Link } from "react-router-dom";

interface Tenant {
  _id: string;
  name: string;
  companyName: string;
  isActive: boolean;
}

interface Form {
  _id: string;
  id: string;
  title: string;
  description: string;
  isGlobal: boolean;
  sharedWithTenants: string[];
  isActive: boolean;
  createdAt: string;
}

interface GlobalFormStat {
  tenantId: string;
  tenantName: string;
  companyName: string;
  responseCount: number;
  lastResponse: string;
}

export default function GlobalFormManagement() {
  const [forms, setForms] = useState<Form[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTenants, setLoadingTenants] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [selectedTenants, setSelectedTenants] = useState<string[]>([]);
  const [formStats, setFormStats] = useState<GlobalFormStat[]>([]);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { showSuccess, showError, showConfirm } = useNotification();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    if (openDropdownId) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdownId]);

  const handleDuplicate = async (form: Form) => {
    try {
      await apiClient.duplicateForm(form.id || form._id);
      showSuccess(`Global form "${form.title}" duplicated successfully`);
      fetchData();
    } catch (error: any) {
      showError(error.response?.message || error.message || "Failed to duplicate form");
    }
  };

  const handleDelete = (form: Form) => {
    showConfirm(
      `Are you sure you want to delete "${form.title}"? This action cannot be undone.`,
      async () => {
        try {
          await apiClient.deleteForm(form.id || form._id);
          showSuccess(`Global form "${form.title}" deleted successfully`);
          fetchData();
        } catch (error: any) {
          showError(error.response?.message || error.message || "Failed to delete form");
        }
      },
      "Delete Global Form",
      "Delete",
      "Cancel"
    );
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const formsData = await apiClient.getForms({ isGlobal: true, skipCounts: true, summaryOnly: true });
      setForms(formsData.forms || []);
      setLoading(false);

      // Fetch active tenants in background without blocking form list render
      apiClient.getTenants("", "active").then(tenantsData => {
        setTenants(tenantsData.tenants || []);
      }).catch(err => {
        console.error("Error fetching background tenants:", err);
      });
    } catch (error: any) {
      showError(error.response?.message || "Failed to fetch forms");
      setLoading(false);
    }
  };

  const handleOpenAssign = async (form: Form) => {
    setSelectedForm(form);
    const sanitizedTenants = (form.sharedWithTenants || []).map((t: any) =>
      typeof t === 'object' && t !== null ? (t._id || t.id || t).toString() : String(t)
    );
    setSelectedTenants(sanitizedTenants);
    setShowAssignModal(true);
    if (tenants.length === 0) {
      setLoadingTenants(true);
      try {
        const tenantsData = await apiClient.getTenants("", "active");
        setTenants(tenantsData.tenants || []);
      } catch (error: any) {
        showError(error.response?.message || "Failed to fetch active tenants");
      } finally {
        setLoadingTenants(false);
      }
    }
  };

  const handleViewStats = async (form: Form) => {
    console.log("Viewing stats for form:", form);
    setSelectedForm(form);
    setShowStatsModal(true);
    setLoadingStats(true);
    try {
      const response = await apiClient.getGlobalFormStats(form._id);
      console.log("Stats response:", response);
      setFormStats(response.stats || []);
    } catch (error: any) {
      console.error("Error fetching form stats:", error);
      showError(error.response?.message || error.message || "Failed to fetch form statistics");
      setShowStatsModal(false);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleToggleTenant = (tenantId: string) => {
    setSelectedTenants(prev => 
      prev.includes(tenantId) 
        ? prev.filter(id => id !== tenantId)
        : [...prev, tenantId]
    );
  };

  const handleSaveAssignment = async () => {
    if (!selectedForm) return;

    try {
      await apiClient.updateForm(selectedForm._id, {
        isGlobal: true,
        sharedWithTenants: selectedTenants
      });
      showSuccess("Form assignments updated successfully");
      setShowAssignModal(false);
      fetchData();
    } catch (error: any) {
      console.error("Failed to save assignments:", error);
      showError(error.response?.message || error.message || "Failed to update assignments");
    }
  };

  const filteredForms = forms.filter(form => 
    form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    form.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-950/40 dark:to-primary-900/20 rounded-2xl p-5 sm:p-6 border border-primary-200 dark:border-primary-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-primary-900 dark:text-primary-100 tracking-tight">
                Global Form Management
              </h1>
              <p className="text-primary-600 dark:text-primary-400 mt-0.5 text-xs sm:text-sm">
                Create forms and assign them to multiple tenants
              </p>
            </div>
          </div>
          <Link
            to="/forms/create?isGlobal=true"
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 w-full sm:w-auto text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Global Form</span>
          </Link>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 p-4 sm:p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center flex-shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">{forms.length}</p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Global Forms</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 sm:p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              {forms.reduce((acc, f) => acc + (f.sharedWithTenants?.length || 0), 0)}
            </p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Tenant Assignments</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 sm:p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">{tenants.length}</p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Active Tenants</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search global forms by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-sm font-medium placeholder:text-gray-400 bg-gray-50/50 dark:bg-gray-800/40 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      {/* Forms List */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredForms.map((form) => (
            <div
              key={form._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <div className="w-11 h-11 bg-primary-50 dark:bg-primary-900/30 text-primary-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm border border-primary-100 dark:border-primary-800/60 mt-0.5">
                    <FileText className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight truncate">
                        {form.title}
                      </h3>
                      {form.isGlobal && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-full border border-emerald-200 dark:border-emerald-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Global
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-1 line-clamp-2 leading-relaxed">
                      {form.description || "No description provided."}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1.5 font-medium px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                        <Building2 className="w-3.5 h-3.5 text-primary-500" />
                        <span>Assigned to <strong className="text-gray-900 dark:text-gray-100 font-semibold">{form.sharedWithTenants?.length || 0}</strong> tenants</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        Created {new Date(form.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 dark:border-gray-800 flex-shrink-0 justify-end">
                  <Link
                    to={`/forms/${form.id || form._id}/preview`}
                    className="p-2 sm:px-3 py-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 dark:text-gray-300 dark:hover:bg-primary-900/30 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 border border-gray-200 dark:border-gray-700"
                    title="Preview Form"
                  >
                    <Eye className="w-4 h-4" />
                    <span className="hidden sm:inline">Preview</span>
                  </Link>

                  <Link
                    to={`/forms/${form.id || form._id}/edit`}
                    className="px-3 sm:px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-750 dark:text-gray-200 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1.5"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </Link>

                  <button
                    onClick={() => handleOpenAssign(form)}
                    className="px-3 sm:px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1.5"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Assign</span>
                  </button>

                  {/* Dropdown Menu for Extra Actions */}
                  <div className="relative" ref={openDropdownId === form._id ? dropdownRef : null}>
                    <button
                      onClick={() => setOpenDropdownId(openDropdownId === form._id ? null : form._id)}
                      className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-200 border border-gray-200 dark:border-gray-700"
                      title="More Options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {openDropdownId === form._id && (
                      <div className="absolute right-0 top-11 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
                        <button
                          onClick={() => { handleViewStats(form); setOpenDropdownId(null); }}
                          className="w-full px-4 py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-900/20 flex items-center gap-2.5 font-medium transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-primary-600" />
                          <span>View Stats</span>
                        </button>

                        <Link
                          to={`/forms/${form.id || form._id}/analytics`}
                          onClick={() => setOpenDropdownId(null)}
                          className="w-full px-4 py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-900/20 flex items-center gap-2.5 font-medium transition-colors"
                        >
                          <TrendingUp className="w-4 h-4 text-purple-600" />
                          <span>Form Analytics</span>
                        </Link>

                        <button
                          onClick={() => { handleDuplicate(form); setOpenDropdownId(null); }}
                          className="w-full px-4 py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-2.5 font-medium transition-colors"
                        >
                          <Copy className="w-4 h-4 text-blue-600" />
                          <span>Duplicate Form</span>
                        </button>

                        <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                        <button
                          onClick={() => { handleDelete(form); setOpenDropdownId(null); }}
                          className="w-full px-4 py-2 text-xs sm:text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 font-semibold transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                          <span>Delete Form</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredForms.length === 0 && (
            <div className="text-center p-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
              <p className="text-gray-500">No forms found matching your search.</p>
            </div>
          )}
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md transition-all duration-300">
          <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-[2rem] w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col border border-white/20">
            <div className="p-4 sm:p-8 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gradient-to-br from-primary-50/50 to-transparent dark:from-primary-900/10">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                    <Building2 className="w-5 h-5 text-primary-600" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                    Tenant Access
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 font-medium">
                  Assign <span className="text-primary-600 font-bold">"{selectedForm?.title}"</span> to specific tenants
                </p>
              </div>
              <button
                onClick={() => setShowAssignModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-200"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
              {loadingTenants ? (
                <div className="flex flex-col items-center justify-center p-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600"></div>
                  <p className="mt-4 text-xs sm:text-sm text-gray-500 font-medium">Loading active tenants...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {tenants.map((tenant) => (
                    <button
                      key={tenant._id}
                      onClick={() => handleToggleTenant(tenant._id)}
                      className={`group relative flex items-center justify-between p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 ${
                        selectedTenants.includes(tenant._id)
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-lg shadow-primary-500/10"
                          : "border-gray-100 dark:border-gray-800 hover:border-primary-200 dark:hover:border-primary-800 bg-white dark:bg-gray-800/40"
                      }`}
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                          selectedTenants.includes(tenant._id)
                            ? "bg-primary-600 text-white scale-110 shadow-lg"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-400 group-hover:scale-105"
                        }`}>
                          <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div className="text-left min-w-0 flex-1">
                          <p className={`font-black text-xs sm:text-sm tracking-tight truncate ${
                            selectedTenants.includes(tenant._id) ? "text-primary-900 dark:text-primary-100" : "text-gray-700 dark:text-gray-300"
                          }`}>
                            {tenant.companyName || tenant.name}
                          </p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">{tenant.name}</p>
                        </div>
                      </div>
                      {selectedTenants.includes(tenant._id) && (
                        <div className="bg-primary-500 rounded-full p-1 shadow-lg ml-2 flex-shrink-0">
                          <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 sm:p-8 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-ping" />
                <p className="text-xs sm:text-sm font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                  {selectedTenants.length} <span className="text-gray-400">Tenants Selected</span>
                </p>
              </div>
              <div className="flex gap-2 sm:gap-4 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-black text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAssignment}
                  className="group relative px-6 sm:px-10 py-3 sm:py-4 bg-primary-600 text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black shadow-lg transition-all duration-300 active:scale-95 overflow-hidden flex-1 sm:flex-none"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" />
                    Save Assignments
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md transition-all duration-300">
          <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-[2rem] w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col border border-white/20">
            <div className="p-4 sm:p-8 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gradient-to-br from-primary-50/50 to-transparent dark:from-primary-900/10">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-primary-600" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                    Form Insights
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 font-medium">
                  Global analytics for <span className="text-primary-600 font-bold">"{selectedForm?.title}"</span>
                </p>
              </div>
              <button
                onClick={() => setShowStatsModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-200"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
              {loadingStats ? (
                <div className="flex flex-col items-center justify-center p-12 sm:p-20">
                  <div className="relative">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-primary-100 rounded-full animate-pulse"></div>
                    <div className="absolute inset-0 w-12 h-12 sm:w-16 sm:h-16 border-4 border-t-primary-600 rounded-full animate-spin"></div>
                  </div>
                  <p className="mt-4 sm:mt-6 text-xs sm:text-sm text-gray-400 font-bold animate-pulse">Analyzing data...</p>
                </div>
              ) : formStats.length > 0 ? (
                <div className="space-y-6 sm:space-y-8">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-blue-100 dark:border-blue-800/50">
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Total</span>
                      </div>
                      <p className="text-xl sm:text-2xl font-black text-blue-900 dark:text-blue-100">
                        {formStats.reduce((acc, curr) => acc + curr.responseCount, 0)}
                      </p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-purple-100 dark:border-purple-800/50">
                      <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-1">
                        <Users className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Tenants</span>
                      </div>
                      <p className="text-xl sm:text-2xl font-black text-purple-900 dark:text-purple-100">
                        {formStats.length}
                      </p>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Recent</span>
                      </div>
                      <p className="text-xs font-bold text-emerald-900 dark:text-emerald-100 leading-tight">
                        {(() => {
                          const dates = formStats.filter(s => s.lastResponse).map(s => new Date(s.lastResponse).getTime());
                          return dates.length > 0 ? new Date(Math.max(...dates)).toLocaleDateString() : "No responses";
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* Tenant List */}
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-xs sm:text-sm font-black text-gray-400 uppercase tracking-widest px-1">
                      Tenant Breakdown
                    </h3>
                    {formStats.map((stat, idx) => {
                      const totalResponses = formStats.reduce((acc, curr) => acc + curr.responseCount, 0);
                      const percentage = totalResponses > 0 ? (stat.responseCount / totalResponses) * 100 : 0;
                      
                      return (
                        <div
                          key={stat.tenantId || idx}
                          className="group relative flex flex-col p-4 sm:p-5 bg-white dark:bg-gray-800/40 rounded-xl sm:rounded-[1.5rem] border border-gray-100 dark:border-gray-700/50 hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 hover:shadow-xl"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 pr-2">
                              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner border border-white dark:border-gray-600 flex-shrink-0">
                                <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-black text-xs sm:text-base text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors truncate">
                                  {stat.companyName}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                  <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-[10px] font-bold text-gray-500 rounded-md truncate max-w-[120px]">
                                    {stat.tenantName}
                                  </span>
                                  <span className="text-[10px] text-gray-400 flex items-center gap-1 font-medium">
                                    <Clock className="w-3 h-3" />
                                    {stat.lastResponse ? new Date(stat.lastResponse).toLocaleDateString() : "No submissions"}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="text-xl sm:text-3xl font-black bg-gradient-to-br from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                {stat.responseCount}
                              </p>
                              <p className="text-[9px] sm:text-[10px] uppercase tracking-wider font-black text-gray-400">
                                Submissions
                              </p>
                            </div>
                          </div>
                          
                          {/* Progress Bar */}
                          <div className="w-full h-2 sm:h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 sm:py-20 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl sm:rounded-[2rem] border-4 border-dashed border-gray-100 dark:border-gray-800 p-4">
                  <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xl border border-gray-50 dark:border-gray-700">
                    <BarChart3 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-200" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white mb-2">No data yet!</h4>
                  <p className="text-xs sm:text-sm text-gray-400 font-medium max-w-xs mx-auto">
                    Once tenants start submitting responses, your insights will bloom here.
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-8 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-end">
              <button
                onClick={() => setShowStatsModal(false)}
                className="w-full sm:w-auto px-8 sm:px-10 py-3 sm:py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black shadow-lg transition-all duration-300 active:scale-95 text-center"
              >
                <span>Got it!</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
