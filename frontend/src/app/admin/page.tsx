"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchApi } from "@/lib/api";

interface Application {
  id: number;
  user_id: number;
  amount: number;
  term_months: number;
  score: number;
  status: string;
}

export default function AdminDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const data = await fetchApi("/admin/applications");
      setApplications(data || []);
      setError("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Мэдээлэл татахад алдаа гарлаа. Та админ эрхтэй эсэхээ шалгана уу.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDecision = async (id: number, decision: "approved" | "rejected") => {
    const note = prompt(`Хүсэлт #${id}-г ${decision === 'approved' ? 'ЗӨВШӨӨРӨХ' : 'ТАТГАЛЗАХ'} гэж байна. Тэмдэглэл бичих үү?`);
    if (note === null) return;

    try {
      await fetchApi("/admin/decision", {
        method: "POST",
        body: JSON.stringify({
          application_id: id,
          decision: decision,
          note: note
        })
      });
      await loadData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Алдаа гарлаа: " + message);
    }
  };

  const pendingCount = applications.filter(a => a.status === 'pending' || a.status === 'review').length;
  const approvedCount = applications.filter(a => a.status === 'approved').length;
  const rejectedCount = applications.filter(a => a.status === 'rejected').length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-center">
        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl text-red-700 font-semibold mb-2">Хандах эрхгүй эсвэл алдаа гарлаа</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-[slideUp_0.4s_ease-out]">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Нийт зээлийн хүсэлтүүд</h1>
        <p className="text-slate-500 mt-1">Системд ирсэн бүх хүсэлтийг хянах, шийдвэрлэх самбар</p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Хүлээгдэж буй</p>
              <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Зөвшөөрсөн</p>
              <p className="text-2xl font-bold text-slate-900">{approvedCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Татгалзсан</p>
              <p className="text-2xl font-bold text-slate-900">{rejectedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Хэрэглэгч</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Дүн</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Оноо</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Статус</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Одоогоор ямар ч хүсэлт бүртгэгдээгүй байна
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 text-slate-600 font-mono text-sm">#{app.id}</td>
                    <td className="py-3 px-4 text-slate-600 text-sm">Хэрэглэгч #{app.user_id}</td>
                    <td className="py-3 px-4">
                      <p className="text-slate-900 font-medium text-sm">{Number(app.amount).toLocaleString()} ₮</p>
                      <p className="text-slate-500 text-xs">{app.term_months} сар</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-900 font-medium text-sm">{app.score}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                        app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {app.status === 'approved' ? 'Зөвшөөрсөн' :
                         app.status === 'rejected' ? 'Татгалзсан' :
                         'Хүлээгдэж буй'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {(app.status === 'review' || app.status === 'pending') ? (
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleDecision(app.id, 'approved')}
                            className="px-3 py-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg text-xs font-semibold transition-colors"
                          >
                            Зөвшөөрөх
                          </button>
                          <button 
                            onClick={() => handleDecision(app.id, 'rejected')}
                            className="px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-xs font-semibold transition-colors"
                          >
                            Татгалзах
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-sm">Шийдвэрлэгдсэн</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
