export interface FlightResult {
  price: number;
  currency: string;
  airline: string;
  details: string;
  found: boolean;
  searchDate: string;
  flightDates: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'error';
  result?: FlightResult;
}

export enum AppStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  WAITING = 'WAITING',
}