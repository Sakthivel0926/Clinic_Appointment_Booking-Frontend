"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import { NotificationProvider } from "@/context/NotificationContext";

export default function PatientLayout({ children }) {
  return (
    <ProtectedRoute requiredRole="PATIENT">
      <NotificationProvider>
        <div className="flex min-h-screen bg-app">
          <Sidebar role="PATIENT" />

          <div className="flex flex-1 flex-col overflow-hidden">
            <main className="flex-1 overflow-y-auto p-6 lg:p-8">
              {children}
            </main>
          </div>
        </div>
      </NotificationProvider>
    </ProtectedRoute>
  );
}