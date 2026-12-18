import { useState } from "react";
import { eur } from "./format";
import { Close, Plus, Minus } from "./icons";
import Shoe from "./Shoe";

export default function Cart({ cart, setCart, onClose }) {
  const [step, setStep] = useState("bag"); // bag -> details -> done
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const total = cart.reduce((n, l) => n + l.price * l.qty, 0);

  const change = (i, d) =>
    setCart((c) =>
      c.flatMap((l, j) =>
        j !== i
          ? [l]
          : l.qty + d < 1
            ? []
            : [{ ...l, qty: Math.min(10, l.qty + d) }],
      ),
    );

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: cart.map(({ id, size, qty }) => ({ id, size, qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Something went wrong. Try again.");
      window.location.href = data.url
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const title =
    step === "done"
      ? "Order placed"
      : step === "details"
        ? "Delivery details"
        : "Your bag";

  return (
    <>
      <header className="flex items-center justify-between px-6 py-5">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="grid size-10 place-items-center rounded-full transition-transform duration-150 ease-out-strong active:scale-95"
        >
          <Close />
        </button>
      </header>

      {step === "done" && (
        <div className="px-6">
          <p className="text-lg">
            Thanks, {form.name.split(" ")[0]}. Your order{" "}
            <strong className="tabular-nums">{order?.orderId}</strong> for{" "}
            {eur(order?.total ?? 0)} is confirmed.
          </p>
          <p className="mt-2 text-slate">
            No payment was taken. This is a demo shop.
          </p>
          <button
            className="btn mt-8"
            onClick={() => {
              setStep("bag");
              onClose();
            }}
          >
            Keep shopping
          </button>
        </div>
      )}

      {step === "bag" &&
        (cart.length === 0 ? (
          <div className="px-6">
            <p className="text-slate">
              Your bag is empty. Pick a pair and a size to get started.
            </p>
            <button className="btn mt-6" onClick={onClose}>
              Browse shoes
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {cart.map((l, i) => (
                <li key={l.id + l.size} className="flex gap-4 py-4">
                  <div className="grid w-24 shrink-0 place-items-center rounded-xl bg-mist p-2">
                    {l.image ? (
                      <img
                        src={l.image}
                        alt={l.name}
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    ) : (
                      <Shoe colors={l.colors} className="w-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{l.name}</p>
                    <p className="text-sm text-slate">EU {l.size}</p>
                    <div className="mt-2 flex items-center gap-1">
                      <button
                        aria-label={`Remove one ${l.name}`}
                        onClick={() => change(i, -1)}
                        className="grid size-8 place-items-center rounded-full ring-1 ring-inset ring-ink/20 transition-transform duration-150 ease-out-strong active:scale-90"
                      >
                        <Minus />
                      </button>
                      <span className="w-8 text-center tabular-nums">
                        {l.qty}
                      </span>
                      <button
                        aria-label={`Add one ${l.name}`}
                        onClick={() => change(i, 1)}
                        className="grid size-8 place-items-center rounded-full ring-1 ring-inset ring-ink/20 transition-transform duration-150 ease-out-strong active:scale-90"
                      >
                        <Plus />
                      </button>
                    </div>
                  </div>
                  <p className="tabular-nums">{eur(l.price * l.qty)}</p>
                </li>
              ))}
            </ul>
            <footer className="border-t border-ink/10 p-6">
              <p className="mb-4 flex justify-between text-lg font-medium">
                <span>Total</span>
                <span className="tabular-nums">{eur(total)}</span>
              </p>
              <button className="btn w-full" onClick={() => setStep("details")}>
                Continue to delivery
              </button>
            </footer>
          </>
        ))}

      {step === "details" && (
        <form
          onSubmit={submit}
          className="flex flex-1 flex-col overflow-y-auto px-6 pb-6"
        >
          <label className="block text-sm font-medium">
            Full name
            <input
              required
              className="field"
              value={form.name}
              onChange={set("name")}
              autoComplete="name"
            />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Email
            <input
              required
              type="email"
              className="field"
              value={form.email}
              onChange={set("email")}
              autoComplete="email"
            />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Street and number
            <input
              required
              className="field"
              value={form.address}
              onChange={set("address")}
              autoComplete="street-address"
            />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Postcode and city
            <input
              required
              className="field"
              value={form.city}
              onChange={set("city")}
              autoComplete="address-level2"
            />
          </label>
          {error && (
            <p role="alert" className="mt-4 text-sm font-medium text-[#B3261E]">
              {error}
            </p>
          )}
          <p className="mt-6 text-sm opacity-70">
            Demo shop: pay with test card 4242 4242 4242 4242, any future date, any CVC.
          </p>
          <div className="mt-auto flex gap-3 pt-8">
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => setStep("bag")}
            >
              Back
            </button>
            <button className="btn flex-1" disabled={busy}>
              {busy ? "Placing order…" : `Place order · ${eur(total)}`}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
