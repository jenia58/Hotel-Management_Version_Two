import { EmailTemplate } from "../../../generated/prisma/enums";
import { envVars } from "../../config/env";
import { formatHotelLocalDate } from "../../utils/hotel-date";
import type { BookingEmailContext, RenderedEmailBody } from "./notification.interface";

const escapeHtml = (text: string | null | undefined): string => {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const buildBookingEmailSubject = (
  template: EmailTemplate,
  bookingId: string,
): string => {
  switch (template) {
    case "BOOKING_REQUEST_RECEIVED":
      return `Booking request received — ${bookingId}`;
    case "BOOKING_CONFIRMED":
      return `Booking confirmed — ${bookingId}`;
    case "BOOKING_CANCELLED":
      return `Booking cancelled — ${bookingId}`;
  }
};

export const renderBookingEmail = (
  template: EmailTemplate,
  context: BookingEmailContext,
): RenderedEmailBody => {
  const safeName = escapeHtml(context.customerName);
  const safeRoomName = escapeHtml(context.room.name);
  const safeRoomNumber = escapeHtml(context.room.roomNumber);
  const safeRoomType = escapeHtml(context.room.type);
  const bookingId = context.booking.id;

  const checkInStr = formatHotelLocalDate(context.booking.checkIn, envVars.HOTEL_TIME_ZONE);
  const checkOutStr = formatHotelLocalDate(context.booking.checkOut, envVars.HOTEL_TIME_ZONE);

  const totalStr = context.booking.totalAmount.toFixed(2);
  const depositStr = context.booking.depositAmount.toFixed(2);
  const remainingStr = context.booking.remainingAmount.toFixed(2);
  const currency = context.booking.currency;

  switch (template) {
    case "BOOKING_REQUEST_RECEIVED": {
      const text = [
        `Dear ${context.customerName},`,
        ``,
        `Your booking request was received.`,
        `Please note: this booking request is NOT yet confirmed, and the room is NOT yet reserved.`,
        ``,
        `Booking Details:`,
        `- Booking ID: ${bookingId}`,
        `- Room: ${context.room.name} (#${context.room.roomNumber})`,
        `- Room Type: ${context.room.type}`,
        `- Check-in: ${checkInStr}`,
        `- Check-out: ${checkOutStr}`,
        `- Nights: ${context.booking.numberOfNights}`,
        `- Guests: ${context.booking.numberOfGuests}`,
        `- Total Amount: ${totalStr} ${currency}`,
        `- Deposit Required: ${depositStr} ${currency}`,
        `- Remaining Balance: ${remainingStr} ${currency}`,
        `- Current Booking Status: ${context.booking.bookingStatus}`,
        ``,
        `Best regards,`,
        `Hotel Management Team`,
      ].join("\n");

      const html = [
        `<p>Dear ${safeName},</p>`,
        `<p>Your booking request was received.</p>`,
        `<p><strong>Please note:</strong> this booking request is NOT yet confirmed, and the room is NOT yet reserved.</p>`,
        `<h3>Booking Details:</h3>`,
        `<ul>`,
        `  <li><strong>Booking ID:</strong> ${bookingId}</li>`,
        `  <li><strong>Room:</strong> ${safeRoomName} (#${safeRoomNumber})</li>`,
        `  <li><strong>Room Type:</strong> ${safeRoomType}</li>`,
        `  <li><strong>Check-in:</strong> ${checkInStr}</li>`,
        `  <li><strong>Check-out:</strong> ${checkOutStr}</li>`,
        `  <li><strong>Nights:</strong> ${context.booking.numberOfNights}</li>`,
        `  <li><strong>Guests:</strong> ${context.booking.numberOfGuests}</li>`,
        `  <li><strong>Total Amount:</strong> ${totalStr} ${currency}</li>`,
        `  <li><strong>Deposit Required:</strong> ${depositStr} ${currency}</li>`,
        `  <li><strong>Remaining Balance:</strong> ${remainingStr} ${currency}</li>`,
        `  <li><strong>Current Booking Status:</strong> ${context.booking.bookingStatus}</li>`,
        `</ul>`,
        `<p>Best regards,<br/>Hotel Management Team</p>`,
      ].join("\n");

      return { text, html };
    }

    case "BOOKING_CONFIRMED": {
      const approvedAtStr = context.booking.approvedAt
        ? context.booking.approvedAt.toISOString()
        : new Date().toISOString();

      const text = [
        `Dear ${context.customerName},`,
        ``,
        `Your booking was confirmed at ${approvedAtStr}.`,
        ``,
        `Confirmation Details:`,
        `- Booking ID: ${bookingId}`,
        `- Room: ${context.room.name} (#${context.room.roomNumber})`,
        `- Room Type: ${context.room.type}`,
        `- Check-in: ${checkInStr}`,
        `- Check-out: ${checkOutStr}`,
        `- Nights: ${context.booking.numberOfNights}`,
        `- Guests: ${context.booking.numberOfGuests}`,
        `- Deposit Paid: ${depositStr} ${currency}`,
        `- Remaining Balance: ${remainingStr} ${currency}`,
        `- Current Booking Status: ${context.booking.bookingStatus}`,
        ``,
        `We look forward to hosting you.`,
        ``,
        `Best regards,`,
        `Hotel Management Team`,
      ].join("\n");

      const html = [
        `<p>Dear ${safeName},</p>`,
        `<p>Your booking was confirmed at ${escapeHtml(approvedAtStr)}.</p>`,
        `<h3>Confirmation Details:</h3>`,
        `<ul>`,
        `  <li><strong>Booking ID:</strong> ${bookingId}</li>`,
        `  <li><strong>Room:</strong> ${safeRoomName} (#${safeRoomNumber})</li>`,
        `  <li><strong>Room Type:</strong> ${safeRoomType}</li>`,
        `  <li><strong>Check-in:</strong> ${checkInStr}</li>`,
        `  <li><strong>Check-out:</strong> ${checkOutStr}</li>`,
        `  <li><strong>Nights:</strong> ${context.booking.numberOfNights}</li>`,
        `  <li><strong>Guests:</strong> ${context.booking.numberOfGuests}</li>`,
        `  <li><strong>Deposit Paid:</strong> ${depositStr} ${currency}</li>`,
        `  <li><strong>Remaining Balance:</strong> ${remainingStr} ${currency}</li>`,
        `  <li><strong>Current Booking Status:</strong> ${context.booking.bookingStatus}</li>`,
        `</ul>`,
        `<p>We look forward to hosting you.</p>`,
        `<p>Best regards,<br/>Hotel Management Team</p>`,
      ].join("\n");

      return { text, html };
    }

    case "BOOKING_CANCELLED": {
      const cancellationTimeStr = context.cancellation
        ? context.cancellation.cancellationTime.toISOString()
        : new Date().toISOString();
      const safeReason = escapeHtml(context.cancellation?.reason || "No reason provided");
      const safeCancelledBy = escapeHtml(context.cancellation?.cancelledBy || "SYSTEM");

      let refundDescription = "No refund is due.";
      const refundAmount = context.cancellation?.refundAmount ?? null;

      if (refundAmount && refundAmount.greaterThan(0)) {
        const localRefund = context.refund;
        if (!localRefund) {
          refundDescription = "Refund requires administrative reconciliation.";
        } else {
          switch (localRefund.status) {
            case "PENDING":
              refundDescription = "Refund preparation is pending.";
              break;
            case "PROCESSING":
              refundDescription = "Refund processing is underway.";
              break;
            case "SUCCEEDED":
              refundDescription = "Refund completed.";
              break;
            case "FAILED":
            case "CANCELLED":
            default:
              refundDescription = "Refund requires follow-up.";
              break;
          }
        }
      }

      const textRefundAmount = refundAmount ? refundAmount.toFixed(2) : "0.00";

      const text = [
        `Dear ${context.customerName},`,
        ``,
        `Your booking was cancelled at ${cancellationTimeStr}.`,
        ``,
        `Cancellation Details:`,
        `- Booking ID: ${bookingId}`,
        `- Room: ${context.room.name} (#${context.room.roomNumber})`,
        `- Stay Dates: ${checkInStr} to ${checkOutStr}`,
        `- Cancelled By: ${context.cancellation?.cancelledBy || "SYSTEM"}`,
        `- Cancellation Reason: ${context.cancellation?.reason || "No reason provided"}`,
        `- Refund Amount: ${textRefundAmount} ${currency}`,
        `- Refund Status: ${refundDescription}`,
        ``,
        `Best regards,`,
        `Hotel Management Team`,
      ].join("\n");

      const html = [
        `<p>Dear ${safeName},</p>`,
        `<p>Your booking was cancelled at ${escapeHtml(cancellationTimeStr)}.</p>`,
        `<h3>Cancellation Details:</h3>`,
        `<ul>`,
        `  <li><strong>Booking ID:</strong> ${bookingId}</li>`,
        `  <li><strong>Room:</strong> ${safeRoomName} (#${safeRoomNumber})</li>`,
        `  <li><strong>Stay Dates:</strong> ${checkInStr} to ${checkOutStr}</li>`,
        `  <li><strong>Cancelled By:</strong> ${safeCancelledBy}</li>`,
        `  <li><strong>Cancellation Reason:</strong> ${safeReason}</li>`,
        `  <li><strong>Refund Amount:</strong> ${textRefundAmount} ${currency}</li>`,
        `  <li><strong>Refund Status:</strong> ${escapeHtml(refundDescription)}</li>`,
        `</ul>`,
        `<p>Best regards,<br/>Hotel Management Team</p>`,
      ].join("\n");

      return { text, html };
    }

    default:
      throw new Error(`Unsupported email template: ${template}`);
  }
};
