import { apiClient, mockResponse } from "./client";
import { USE_MOCKS } from "../utils/constants";

export function submitContactInquiry(payload) {
  if (USE_MOCKS) {
    return mockResponse({
      inquiry: {
        id: 1,
        referenceCode: `HA-${Math.floor(100000 + Math.random() * 900000)}`,
        ...payload,
        status: "new",
        createdAt: new Date().toISOString(),
      },
    });
  }
  return apiClient.post("/contact", payload);
}
