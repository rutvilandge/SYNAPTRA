export const SERVICE_NAME = 'SYNAPTRA';

export interface HealthResponse {
  status: 'ok';
  service: typeof SERVICE_NAME;
}
