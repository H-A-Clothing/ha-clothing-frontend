import { apiClient, mockResponse } from "./client";
import {
  getMockAuditLogs,
  getMockSystemSettings,
  updateMockSystemSettingsSection,
} from "./mocks/system.mock";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

export async function fetchSystemSettings() {
  if (USE_MOCKS) {
    return mockResponse(getMockSystemSettings());
  }
  const res = await apiClient.get("/admin/system/settings");
  return res?.data ?? res;
}

export async function updateSystemSettingsSection(section, config) {
  if (USE_MOCKS) {
    return mockResponse(updateMockSystemSettingsSection(section, config));
  }
  const res = await apiClient.put(`/admin/system/settings/${section}`, config);
  return res?.data ?? res;
}

export async function fetchAuditLogs(params = {}) {
  if (USE_MOCKS) {
    return mockResponse(getMockAuditLogs(params));
  }
  const res = await apiClient.get("/admin/system/audit-logs", params);
  return res?.data ?? res;
}
