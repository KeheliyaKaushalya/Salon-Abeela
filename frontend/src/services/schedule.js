import { useEffect, useState } from 'react';
import API from './api';

export const stylists = ['Any Available', 'Hemamali', 'Wageesha', 'Nishadi', 'Rasula'];
export const salonDate = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Colombo' }).format(new Date());
export const serviceName = (booking) =>
  booking.items?.map((item) => item.name).join(' + ') || booking.service?.name || 'Service';

export function useSlots(date, stylist, serviceIds, bookingId) {
  const [state, setState] = useState({});
  const [revision, refresh] = useState(0);
  useEffect(() => {
    if (!date || (!serviceIds && !bookingId)) {
      setState({});
      return;
    }
    const controller = new AbortController();
    setState({ loading: true });
    API.get('/bookings/slots', {
      params: { date, stylist, serviceIds, bookingId },
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (!controller.signal.aborted) setState({ slots: data.available });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ error: error.response?.data?.message || 'Unable to load times' });
      });
    return () => controller.abort();
  }, [date, stylist, serviceIds, bookingId, revision]);
  return { slots: [], ...state, retry: () => refresh((n) => n + 1) };
}
