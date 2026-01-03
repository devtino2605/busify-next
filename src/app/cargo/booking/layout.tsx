import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đặt ký gửi hàng | Busify",
  description: "Đặt dịch vụ ký gửi hàng hóa với Busify",
};

export default function CargoBookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
