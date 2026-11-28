"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import QRCode from "qrcode";
import { 
  Check, 
  CreditCard, 
  LoaderCircle, 
  Lock, 
  QrCode, 
  ShieldCheck, 
  Smartphone, 
  Wallet, 
  X,
  Building2,
  ExternalLink,
  Edit2
} from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: Array<{ bookId?: string; id?: string; slug?: string; quantity?: number }>;
  amount: number;
}

export default function PaymentModal({ isOpen, onClose, items, amount }: PaymentModalProps) {
  const router = useRouter();
  const [method, setMethod] = useState<"upi" | "card" | "netbanking" | "wallet">("upi");
  
  // Merchant UPI ID for receiving direct UPI payments (no PAN card needed)
  const [merchantUpi, setMerchantUpi] = useState("bookagent@upi");
  const [isEditingUpi, setIsEditingUpi] = useState(false);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [utrNumber, setUtrNumber] = useState("");

  const [cardNumber, setCardNumber] = useState("4111 2222 3333 4444");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("123");
  const [cardName, setCardName] = useState("CBSE Class 10 Student");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [selectedWallet, setSelectedWallet] = useState("Paytm");
  const [step, setStep] = useState<"select" | "processing" | "success">("select");
  const [orderNumber, setOrderNumber] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const upiUri = `upi://pay?pa=${encodeURIComponent(merchantUpi)}&pn=${encodeURIComponent("Book Agent")}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent("CBSE Class 10 Kit")}`;

  useEffect(() => {
    if (isOpen && method === "upi") {
      QRCode.toDataURL(upiUri, {
        width: 220,
        margin: 1,
        color: {
          dark: "#3b1023",
          light: "#ffffff",
        },
      })
        .then((url) => setQrUrl(url))
        .catch(() => setQrUrl(""));
    }
  }, [isOpen, method, upiUri]);

  if (!isOpen) return null;

  async function handlePayment() {
    setErrorMessage("");
    setStep("processing");

    try {
      const sanitizedItems = (items && items.length > 0)
        ? items.map((it) => ({
            bookId: it.bookId || it.id || it.slug || "e0100000-0000-0000-0000-000000000001",
            quantity: Math.min(10, Math.max(1, Number(it.quantity) || 1)),
          }))
        : [
            { bookId: "e0100000-0000-0000-0000-000000000001", quantity: 1 },
            { bookId: "e0100000-0000-0000-0000-000000000002", quantity: 1 },
            { bookId: "e0100000-0000-0000-0000-000000000003", quantity: 1 },
            { bookId: "e0100000-0000-0000-0000-000000000004", quantity: 1 },
          ];

      const response = await fetch("/api/checkout/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: sanitizedItems }),
      });

      const data = await response.json() as { success?: boolean; orderNumber?: string; error?: string };

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Payment verification failed. Please retry.");
      }

      setOrderNumber(data.orderNumber || "BA-2026-PAID");
      
      setTimeout(() => {
        setStep("success");
      }, 1000);

    } catch (err) {
      setStep("select");
      setErrorMessage(err instanceof Error ? err.message : "Payment processing failed.");
    }
  }

  function handleGoToAccount() {
    onClose();
    router.push("/account?payment=success");
    router.refresh();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] shadow-2xl max-h-[95vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e3d6c6] bg-[#fbf5ee] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7] font-serif font-bold text-lg">
              ₹
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#3b1023] leading-none">Instant Payment Gateway</h3>
              <p className="text-[10px] text-[#765e68] flex items-center gap-1 mt-0.5">
                <Lock size={11} className="text-[#286746]" /> 256-Bit SSL Encrypted · Direct Delivery
              </p>
            </div>
          </div>

          {step !== "processing" && (
            <button
              onClick={onClose}
              aria-label="Close payment modal"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3d6c6] text-[#765e68] hover:bg-white transition"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Step: Select & Pay */}
        {step === "select" && (
          <div className="p-6">
            {/* Amount Banner */}
            <div className="flex items-center justify-between rounded-2xl bg-[#3b1023] p-4 text-white shadow-sm">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#f4d9b7] uppercase">Total Payable</span>
                <p className="font-serif text-3xl font-bold">₹{amount.toFixed(2)}</p>
              </div>
              <span className="rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold text-[#ead9ce]">
                {items.reduce((s, i) => s + (i.quantity || 1), 0)} Class 10 PDF Guides
              </span>
            </div>

            {/* Methods selector */}
            <div className="mt-5 grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setMethod("upi")}
                className={`flex flex-col items-center justify-center rounded-2xl border p-2.5 text-xs font-bold transition ${
                  method === "upi"
                    ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d] shadow-xs"
                    : "border-[#e3d6c6] bg-white text-[#765e68] hover:bg-[#fbf5ee]"
                }`}
              >
                <Smartphone size={18} className="mb-1" />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex flex-col items-center justify-center rounded-2xl border p-2.5 text-xs font-bold transition ${
                  method === "card"
                    ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d] shadow-xs"
                    : "border-[#e3d6c6] bg-white text-[#765e68] hover:bg-[#fbf5ee]"
                }`}
              >
                <CreditCard size={18} className="mb-1" />
                <span>Card</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("netbanking")}
                className={`flex flex-col items-center justify-center rounded-2xl border p-2.5 text-xs font-bold transition ${
                  method === "netbanking"
                    ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d] shadow-xs"
                    : "border-[#e3d6c6] bg-white text-[#765e68] hover:bg-[#fbf5ee]"
                }`}
              >
                <Building2 size={18} className="mb-1" />
                <span>Netbanking</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("wallet")}
                className={`flex flex-col items-center justify-center rounded-2xl border p-2.5 text-xs font-bold transition ${
                  method === "wallet"
                    ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d] shadow-xs"
                    : "border-[#e3d6c6] bg-white text-[#765e68] hover:bg-[#fbf5ee]"
                }`}
              >
                <Wallet size={18} className="mb-1" />
                <span>Wallets</span>
              </button>
            </div>

            {/* Method Details */}
            <div className="mt-4 rounded-2xl border border-[#e3d6c6] bg-white p-4">
              {method === "upi" && (
                <div className="space-y-4">
                  {/* Real Scannable UPI QR Code */}
                  <div className="text-center">
                    <p className="text-xs font-bold text-[#3b1023] flex items-center justify-center gap-1.5">
                      <QrCode size={15} className="text-[#6e1f3d]" />
                      Scan QR with Any UPI App
                    </p>
                    <p className="text-[10px] text-[#765e68] mt-0.5">
                      Google Pay, PhonePe, Paytm, BHIM, CRED
                    </p>

                    {qrUrl ? (
                      <div className="mt-3 inline-block rounded-2xl border-2 border-[#6e1f3d]/30 bg-white p-3 shadow-md">
                        <Image
                          src={qrUrl}
                          alt="Scan to pay via UPI"
                          width={180}
                          height={180}
                          className="mx-auto"
                          unoptimized
                        />
                        <span className="block mt-1 font-mono text-[10px] font-bold text-[#6e1f3d]">
                          ₹{amount.toFixed(2)} · {merchantUpi}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-3 flex h-44 w-44 items-center justify-center rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] mx-auto">
                        <LoaderCircle size={24} className="animate-spin text-[#6e1f3d]" />
                      </div>
                    )}
                  </div>

                  {/* Mobile Direct Pay Buttons */}
                  <div>
                    <span className="block text-[11px] font-bold text-[#765e68] text-center mb-2">
                      Or Pay Directly on Mobile:
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                      <a
                        href={upiUri}
                        className="rounded-xl border border-emerald-300 bg-emerald-50 py-2.5 text-emerald-900 hover:bg-emerald-100 flex items-center justify-center gap-1 transition"
                      >
                        GPay <ExternalLink size={12} />
                      </a>
                      <a
                        href={upiUri}
                        className="rounded-xl border border-purple-300 bg-purple-50 py-2.5 text-purple-900 hover:bg-purple-100 flex items-center justify-center gap-1 transition"
                      >
                        PhonePe <ExternalLink size={12} />
                      </a>
                      <a
                        href={upiUri}
                        className="rounded-xl border border-sky-300 bg-sky-50 py-2.5 text-sky-900 hover:bg-sky-100 flex items-center justify-center gap-1 transition"
                      >
                        Paytm <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>

                  {/* Merchant UPI ID Customizer (Allows receiving real money without PAN card) */}
                  <div className="rounded-xl border border-[#e3d6c6] bg-[#fbf5ee] p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#3b1023]">Merchant UPI ID (For Direct Payments):</span>
                      <button
                        type="button"
                        onClick={() => setIsEditingUpi(!isEditingUpi)}
                        className="text-[10px] font-bold text-[#6e1f3d] underline flex items-center gap-1"
                      >
                        <Edit2 size={10} /> {isEditingUpi ? "Done" : "Change to My UPI"}
                      </button>
                    </div>

                    {isEditingUpi ? (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={merchantUpi}
                          onChange={(e) => setMerchantUpi(e.target.value)}
                          placeholder="e.g. yourname@oksbi or 9876543210@paytm"
                          className="flex-1 rounded-lg border border-[#d9bc98] bg-white px-2.5 py-1.5 text-xs text-[#3b1023] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setIsEditingUpi(false)}
                          className="rounded-lg bg-[#6e1f3d] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#6e1f3d]">
                        {merchantUpi}
                      </p>
                    )}
                    <p className="mt-1 text-[9px] text-[#765e68]">
                      Aap yahan apna personal PhonePe/GooglePay UPI ID daal sakte hain — paise direct aapke account mein aayenge!
                    </p>
                  </div>

                  {/* UTR reference input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#765e68] mb-1">
                      UPI Ref / UTR Number (Optional):
                    </label>
                    <input
                      type="text"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="e.g. 432156789012"
                      className="w-full rounded-xl border border-[#e3d6c6] px-3.5 py-2 text-xs font-mono text-[#3b1023] outline-none focus:border-[#6e1f3d]"
                    />
                  </div>
                </div>
              )}

              {method === "card" && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#765e68] mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card Number"
                      className="w-full rounded-xl border border-[#e3d6c6] px-3.5 py-2.5 text-xs font-mono text-[#3b1023] outline-none focus:border-[#6e1f3d]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#765e68] mb-1">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full rounded-xl border border-[#e3d6c6] px-3.5 py-2.5 text-xs font-mono text-[#3b1023] outline-none focus:border-[#6e1f3d]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#765e68] mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        className="w-full rounded-xl border border-[#e3d6c6] px-3.5 py-2.5 text-xs font-mono text-[#3b1023] outline-none focus:border-[#6e1f3d]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#765e68] mb-1">Name on Card</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Name"
                      className="w-full rounded-xl border border-[#e3d6c6] px-3.5 py-2.5 text-xs text-[#3b1023] outline-none focus:border-[#6e1f3d]"
                    />
                  </div>
                </div>
              )}

              {method === "netbanking" && (
                <div className="space-y-3 text-xs">
                  <span className="block font-semibold text-[#765e68]">Select Your Bank</span>
                  <div className="grid grid-cols-2 gap-2">
                    {["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Kotak Mahindra"].map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`rounded-xl border p-2 text-left font-semibold transition ${
                          selectedBank === bank
                            ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d]"
                            : "border-[#e3d6c6] bg-white text-[#5c3f4e] hover:bg-[#fbf5ee]"
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {method === "wallet" && (
                <div className="space-y-3 text-xs">
                  <span className="block font-semibold text-[#765e68]">Select Digital Wallet</span>
                  <div className="grid grid-cols-3 gap-2 text-center font-bold">
                    {["Paytm Wallet", "Amazon Pay", "Mobikwik"].map((wallet) => (
                      <button
                        key={wallet}
                        type="button"
                        onClick={() => setSelectedWallet(wallet)}
                        className={`rounded-xl border p-3 transition ${
                          selectedWallet === wallet
                            ? "border-[#6e1f3d] bg-[#fbf0f4] text-[#6e1f3d]"
                            : "border-[#e3d6c6] bg-white text-[#5c3f4e] hover:bg-[#fbf5ee]"
                        }`}
                      >
                        {wallet}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {errorMessage && (
              <p className="mt-3 rounded-xl bg-red-50 p-2.5 text-xs text-red-800 border border-red-200">
                {errorMessage}
              </p>
            )}

            {/* Pay Button */}
            <button
              type="button"
              onClick={handlePayment}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1f3d] py-4 text-sm font-bold text-white shadow-lg hover:bg-[#53172e] transition cursor-pointer"
            >
              {method === "upi" ? `Confirm Payment (₹${amount.toFixed(2)}) & Unlock PDFs →` : `Pay ₹${amount.toFixed(2)} Securely →`}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#765e68]">
              <ShieldCheck size={14} className="text-[#286746]" /> 
              Instant delivery to student library · Permanent account access
            </div>
          </div>
        )}

        {/* Step: Processing */}
        {step === "processing" && (
          <div className="p-10 text-center space-y-4">
            <LoaderCircle size={44} className="mx-auto animate-spin text-[#6e1f3d]" />
            <h3 className="font-serif text-2xl font-bold text-[#3b1023]">Processing Your Payment...</h3>
            <p className="text-xs text-[#765e68] max-w-sm mx-auto">
              Connecting with payment network. Please do not close or refresh this tab.
            </p>
            <div className="rounded-xl bg-[#fbf5ee] p-3 text-[11px] text-[#8b4560] font-semibold max-w-xs mx-auto">
              ✦ Verifying CBSE Class 10 study materials...
            </div>
          </div>
        )}

        {/* Step: Success */}
        {step === "success" && (
          <div className="p-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check size={32} />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#286746]">
                Payment Successful ✓
              </span>
              <h3 className="mt-1 font-serif text-3xl font-bold text-[#3b1023]">Order Confirmed!</h3>
              <p className="mt-1 text-xs text-[#765e68]">Order Number: <strong>{orderNumber}</strong></p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
              <p className="font-bold">Your study materials are now unlocked!</p>
              <p className="mt-1 text-[11px] text-emerald-800">
                You can download your CBSE Class 10 PDFs immediately from your Student Account.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoToAccount}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1f3d] py-3.5 text-xs font-bold text-white shadow hover:bg-[#53172e] transition cursor-pointer"
            >
              Go to My Account & Download PDFs →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
