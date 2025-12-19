declare module "amadeus" {
  interface AmadeusOptions {
    clientId: string;
    clientSecret: string;
    hostname?: string;
  }

  interface Response<T> {
    data: T;
    result: {
      status: number;
    };
  }

  interface FlightOffersSearchParams {
    originLocationCode: string;
    destinationLocationCode: string;
    departureDate: string;
    returnDate?: string;
    adults?: number;
    travelClass?: string;
    nonStop?: boolean;
    max?: number;
  }

  interface HotelsByCityParams {
    cityCode: string;
  }

  interface HotelOffersSearchParams {
    hotelIds: string;
    checkInDate: string;
    checkOutDate: string;
    adults?: number;
    roomQuantity?: number;
    currency?: string;
  }

  class Amadeus {
    constructor(options: AmadeusOptions);

    shopping: {
      flightOffersSearch: {
        get(params: FlightOffersSearchParams): Promise<Response<unknown[]>>;
      };
      hotelOffersSearch: {
        get(params: HotelOffersSearchParams): Promise<Response<unknown[]>>;
      };
    };

    referenceData: {
      locations: {
        hotels: {
          byCity: {
            get(params: HotelsByCityParams): Promise<Response<unknown[]>>;
          };
        };
      };
    };
  }

  export default Amadeus;
}
