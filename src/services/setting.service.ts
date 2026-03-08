import { apiClient } from '@/lib/api-client';
import { ApiResponse, FareSetting } from '@/types';

/**
 * Settings Service - Handles fare settings API calls
 */
class SettingService {
  private readonly endpoint = '/setting';

  /**
   * Get all fare calculation settings
   */
  async getFareSettings(): Promise<ApiResponse<{ settings: FareSetting }>> {
    return apiClient.get<{ settings: FareSetting }>(`${this.endpoint}/fare`);
  }

  /**
   * Update fare settings (can update all or partial fields)
   * @param data - Fare settings to update (baseFare, perKmRate, minimumFare)
   */
  async updateFareSettings(data: Partial<FareSetting>): Promise<ApiResponse<{ settings: FareSetting }>> {
    return apiClient.post<{ settings: FareSetting }>(`${this.endpoint}/fare`, data);
  }
}

export const settingService = new SettingService();
