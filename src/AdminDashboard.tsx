import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

interface ConsultationRequest {
  _id: Id<"consultationRequests">;
  _creationTime: number;
  phoneNumber: string;
  answers: Array<{
    question: string;
    answer: string;
  }>;
  completedAt: number;
  status?: "pending" | "contacted" | "completed";
  notes?: string;
}

export default function AdminDashboard() {
  const [selectedRequest, setSelectedRequest] = useState<ConsultationRequest | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const consultationRequests = useQuery(api.consultation.getConsultationRequests) || [];
  const updateRequestStatus = useMutation(api.consultation.updateRequestStatus);
  const addNotes = useMutation(api.consultation.addNotesToRequest);
  const exportData = useMutation(api.consultation.exportConsultationData);

  const filteredRequests = consultationRequests.filter(request => {
    const matchesStatus = statusFilter === "all" || request.status === statusFilter;
    const matchesSearch = request.phoneNumber.includes(searchTerm) || 
                         request.answers.some(answer => 
                           answer.question.includes(searchTerm) || 
                           answer.answer.includes(searchTerm)
                         );
    return matchesStatus && matchesSearch;
  });

  const handleStatusUpdate = async (requestId: Id<"consultationRequests">, newStatus: "pending" | "contacted" | "completed") => {
    try {
      await updateRequestStatus({ requestId, status: newStatus });
      toast.success("وضعیت درخواست به‌روزرسانی شد");
    } catch (error) {
      toast.error("خطا در به‌روزرسانی وضعیت");
    }
  };

  const handleAddNotes = async (requestId: Id<"consultationRequests">, notes: string) => {
    try {
      await addNotes({ requestId, notes });
      toast.success("یادداشت اضافه شد");
    } catch (error) {
      toast.error("خطا در اضافه کردن یادداشت");
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData({});
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `consultation-requests-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("داده‌ها با موفقیت دانلود شد");
    } catch (error) {
      toast.error("خطا در دانلود داده‌ها");
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "contacted": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case "contacted": return "تماس گرفته شده";
      case "completed": return "تکمیل شده";
      default: return "در انتظار";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">پنل مدیریت مشاوره</h1>
              <p className="text-gray-600 mt-1">مدیریت درخواست‌های مشاوره</p>
            </div>
            <button
              onClick={handleExport}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              دانلود داده‌ها
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                جستجو
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجو در شماره تلفن یا پاسخ‌ها..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                فیلتر وضعیت
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">همه</option>
                <option value="pending">در انتظار</option>
                <option value="contacted">تماس گرفته شده</option>
                <option value="completed">تکمیل شده</option>
              </select>
            </div>
            <div className="flex items-end">
              <div className="bg-gray-100 px-4 py-2 rounded-lg">
                <span className="text-sm text-gray-600">کل درخواست‌ها: </span>
                <span className="font-bold text-orange-600">{filteredRequests.length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Requests List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">درخواست‌های مشاوره</h2>
              </div>
              <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {filteredRequests.map((request) => (
                  <div
                    key={request._id}
                    onClick={() => setSelectedRequest(request)}
                    className={`p-6 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedRequest?._id === request._id ? 'bg-orange-50 border-r-4 border-orange-500' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-medium text-gray-900" dir="ltr">{request.phoneNumber}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(request.completedAt).toLocaleDateString('fa-IR')}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {request.answers[0]?.answer || 'بدون پاسخ'}
                    </p>
                  </div>
                ))}
                {filteredRequests.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    هیچ درخواستی یافت نشد
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Request Details */}
          <div className="lg:col-span-1">
            {selectedRequest ? (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">جزئیات درخواست</h3>
                </div>
                <div className="p-6 space-y-6">
                  {/* Contact Info */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">اطلاعات تماس</h4>
                    <p className="text-gray-600" dir="ltr">{selectedRequest.phoneNumber}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(selectedRequest.completedAt).toLocaleString('fa-IR')}
                    </p>
                  </div>

                  {/* Status Update */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">وضعیت</h4>
                    <select
                      value={selectedRequest.status || "pending"}
                      onChange={(e) => handleStatusUpdate(selectedRequest._id, e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="pending">در انتظار</option>
                      <option value="contacted">تماس گرفته شده</option>
                      <option value="completed">تکمیل شده</option>
                    </select>
                  </div>

                  {/* Answers */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">پاسخ‌های ارزیابی</h4>
                    <div className="space-y-4">
                      {selectedRequest.answers.map((answer, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <p className="font-medium text-gray-800 mb-2 text-sm">
                            {answer.question}
                          </p>
                          <p className="text-gray-600 text-sm">
                            {answer.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">یادداشت‌ها</h4>
                    <textarea
                      defaultValue={selectedRequest.notes || ""}
                      onBlur={(e) => {
                        if (e.target.value !== (selectedRequest.notes || "")) {
                          handleAddNotes(selectedRequest._id, e.target.value);
                        }
                      }}
                      placeholder="یادداشت خود را اینجا بنویسید..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 h-24 resize-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
                یک درخواست را انتخاب کنید تا جزئیات آن را مشاهده کنید
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
