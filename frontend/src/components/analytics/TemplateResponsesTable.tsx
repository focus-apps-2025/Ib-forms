// src/components/Analytics/TemplateResponsesTable.tsx
import React, { useMemo, useState, useEffect } from "react";
import { Eye, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import {
    ALL_COLUMNS,
    displayHeader,
    buildColumnPlan,
    buildTemplateRow,
} from "../../utils/templateExport";

interface ServerPagination {
    currentPage: number; // 1-based
    totalPages: number;
    totalCount: number;
    onPageChange: (newPage: number) => void;
    loading?: boolean;
}

interface Props {
    form: any;
    responses: any[];
    selectedIds: string[];
    onSelectedIdsChange: (ids: string[]) => void;
    onView: (response: any) => void;
    onDelete: (response: any) => void;
    pageSize?: number;
    serverPagination?: ServerPagination;
}

const TemplateResponsesTable: React.FC<Props> = ({
    form,
    responses,
    selectedIds,
    onSelectedIdsChange,
    onView,
    onDelete,
    pageSize = 50,
    serverPagination,
}) => {
    const [localPage, setLocalPage] = useState(0);
    const built = useMemo(() => buildColumnPlan(form), [form]);

    const isServer = !!serverPagination;
    const pageIndex = isServer ? (serverPagination.currentPage - 1) : localPage;
    const totalPages = isServer ? Math.max(1, serverPagination.totalPages) : Math.max(1, Math.ceil(responses.length / pageSize));
    const totalResponses = isServer ? serverPagination.totalCount : responses.length;

    useEffect(() => {
        if (!isServer && localPage > totalPages - 1) setLocalPage(0);
    }, [totalPages, localPage, isServer]);

    // When server paginated, responses is already the current page's slice (e.g. 50 items)
    const pageRows = useMemo(
        () => {
            const slice = isServer ? responses : responses.slice(localPage * pageSize, (localPage + 1) * pageSize);
            return slice.map((r) => ({ response: r, cells: buildTemplateRow(r, built) }));
        },
        [responses, isServer, localPage, pageSize, built]
    );

    const allSelected = responses.length > 0 && selectedIds.length === responses.length;

    const handlePrev = () => {
        if (isServer) {
            if (serverPagination.currentPage > 1) {
                serverPagination.onPageChange(serverPagination.currentPage - 1);
            }
        } else {
            setLocalPage((p) => Math.max(0, p - 1));
        }
    };

    const handleNext = () => {
        if (isServer) {
            if (serverPagination.currentPage < serverPagination.totalPages) {
                serverPagination.onPageChange(serverPagination.currentPage + 1);
            }
        } else {
            setLocalPage((p) => Math.min(totalPages - 1, p + 1));
        }
    };

    return (
        <div className="space-y-3">
            <div className="overflow-auto rounded-lg border border-gray-200 dark:border-gray-700 max-h-[70vh]">
                <table className="text-xs border-collapse w-full">
                    <thead className="sticky top-0 z-30">
                        <tr className="bg-gray-100 dark:bg-gray-800">
                            <th className="sticky left-0 z-40 w-10 px-3 py-2 border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={(e) =>
                                        onSelectedIdsChange(e.target.checked ? responses.map((r) => r.id) : [])
                                    }
                                    className="w-4 h-4 accent-indigo-600 cursor-pointer"
                                />
                            </th>
                            <th className="sticky left-10 z-40 px-3 py-2 border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left uppercase">
                                Actions
                            </th>
                            {ALL_COLUMNS.map((h, i) => (
                                <th
                                    key={i}
                                    title={displayHeader(h)}
                                    className="px-3 py-2 border border-gray-200 dark:border-gray-700 text-left font-semibold text-gray-700 dark:text-gray-200 min-w-40 max-w-64 align-top"
                                >
                                    <div className="line-clamp-3">{displayHeader(h)}</div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {serverPagination?.loading ? (
                            <tr>
                                <td
                                    colSpan={ALL_COLUMNS.length + 2}
                                    className="px-4 py-12 text-center text-gray-500 dark:text-gray-400"
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                        <span>Loading responses page {pageIndex + 1}...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : pageRows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={ALL_COLUMNS.length + 2}
                                    className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                                >
                                    No responses found
                                </td>
                            </tr>
                        ) : (
                            pageRows.map(({ response, cells }, idx) => {
                                const bg = idx % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800";
                                return (
                                    <tr key={response.id || response._id || idx} className="hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-colors">
                                        <td className={`sticky left-0 z-20 px-3 py-2 border border-gray-200 dark:border-gray-700 text-center ${bg}`}>
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(response.id)}
                                                onChange={(e) =>
                                                    onSelectedIdsChange(
                                                        e.target.checked
                                                            ? [...selectedIds, response.id]
                                                            : selectedIds.filter((x) => x !== response.id)
                                                    )
                                                }
                                                className="w-4 h-4 accent-indigo-600 cursor-pointer"
                                            />
                                        </td>
                                        <td className={`sticky left-10 z-20 px-3 py-2 border border-gray-200 dark:border-gray-700 whitespace-nowrap ${bg}`}>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => onView(response)}
                                                    title="View Details"
                                                    className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-blue-600 rounded"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => onDelete(response)}
                                                    title="Delete Response"
                                                    className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                        {cells.map((v, i) => (
                                            <td
                                                key={i}
                                                title={v}
                                                className={`px-3 py-2 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 min-w-40 max-w-64 truncate ${bg}`}
                                            >
                                                {v}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 px-1">
                <span>
                    Showing {pageRows.length} of {totalResponses} total responses · {ALL_COLUMNS.length} template columns
                </span>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePrev}
                        disabled={pageIndex <= 0 || !!serverPagination?.loading}
                        className="p-1.5 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-medium">
                        Page {pageIndex + 1} of {totalPages}
                    </span>
                    <button
                        onClick={handleNext}
                        disabled={pageIndex >= totalPages - 1 || !!serverPagination?.loading}
                        className="p-1.5 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TemplateResponsesTable;