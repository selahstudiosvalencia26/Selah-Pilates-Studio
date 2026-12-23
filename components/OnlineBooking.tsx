"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { LinkButton } from "@/components/Button";
import { bookingApi } from "@/content/booking";
import { DetailsStep } from "@/components/booking/DetailsStep";
import { PayStep } from "@/components/booking/PayStep";
import { PickStep } from "@/components/booking/PickStep";
import { Stepper } from "@/components/booking/Stepper";
import {
  empty,
  enter,
  recall,
  remember,
  thisWeek,
  WEEKS,
  type Deposit,
  type Sent,
  type Slot,
  type Values,
} from "@/components/booking/lib";

// Booking inside the website, in three short steps: pick a time, say who is coming, pay (when the studio asks for a deposit). The
// open classes come from the studio's dashboard and the booking is sent there, so the rules (spots, closed dates, deposit) live in
// one place. With a deposit, the spot is on hold until the studio records the money.
type Step = "pick" | "details";

export function OnlineBooking({ picked, messenger }: { picked: string; messenger: string | null }) {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [gone, setGone] = useState<Slot[]>([]); // today's classes that have started
  const [deposit, setDeposit] = useState<Deposit>(null);
  const [offline, setOffline] = useState(false);
  const [only, setOnly] = useState(picked);
  const [day, setDay] = useState("");
  const [week, setWeek] = useState<number | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [chosen, setChosen] = useState<Slot | null>(null);
  const [v, setV] = useState<Values>(empty);
  const [busy, setBusy] = useState(false);
  const [known, setKnown] = useState(false); // details remembered from last time: no typing needed
  const [askEmail, setAskEmail] = useState(false); // remembered, but without an email
  const [more, setMore] = useState(false); // the optional note
  const [keep, setKeep] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [paid, setPaid] = useState(false); // the receipt has been sent
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const done = useRef(false);

  const load = useCallback(async () => {
    try {
      const { today, sinceMonday } = thisWeek();
      const r = await fetch(`${bookingApi}/api/booking/availability?from=${today}&days=${WEEKS * 7 - sinceMonday}`);
      const j = await r.json();
      if (!j.ok) return setOffline(true);
      setSlots(j.data.classes);
      setGone(((j.data.started ?? []) as Slot[]).map((c) => ({ ...c, spotsLeft: 0, started: true })));
      setDeposit(j.data.deposit ?? null);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);
  useEffect(() => {
    load();
    const saved = recall();
    if (saved) {
      setV((now) => ({ ...now, ...saved }));
      setKnown(true);
      setAskEmail(!saved.email);
    }
  }, [load]);

  // Every change of step brings the top of the booking into view and puts the reader at its first line. The classes are loaded
  // again right after a booking, which can move the page, so it is done on the next frame.
  const where = sent ? "sent" : step;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const frame = requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      document.getElementById("booking-top")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [where]);
  // The browser's Back button steps back through the booking too, until it is made.
  useEffect(() => {
    done.current = Boolean(sent);
  }, [sent]);
  useEffect(() => {
    const back = () => {
      if (!done.current) setStep("pick");
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  const pick = (s: Slot) => {
    setChosen(s);
    setProblem("");
    setV((now) => ({ ...now, spots: "1" }));
    window.history.pushState({ booking: "details" }, "");
    setStep("details");
  };
  const back = () => {
    if (window.history.state?.booking === "details") window.history.back();
    else setStep("pick");
  };

  const contact = (
    <LinkButton href="/contact" variant="dark" className="mt-6">
      Send us a message
    </LinkButton>
  );
  const notice = (title: string, text: string) => (
    <div role="status" className={`rounded-panel bg-sand p-8 sm:p-10 ${enter}`}>
      <p className="font-serif text-3xl">{title}</p>
      <p className="mt-3 max-w-xl text-muted">{text}</p>
      {contact}
    </div>
  );

  if (offline || !bookingApi)
    return notice("Online booking is not available right now.", "Send us a message with the class, day and time you would like.");
  if (!slots) {
    // A soft outline of the page while the classes arrive, so nothing jumps when they appear.
    const block = "animate-pulse rounded-2xl bg-sand motion-reduce:animate-none";
    return (
      <div role="status" aria-label="Loading classes" className="grid gap-8">
        <div className="flex justify-center">
          <Stepper steps={["Pick a time", "Your details", "Payment"]} current={0} />
        </div>
        <div className="flex justify-center gap-2">
          {[28, 24, 28].map((w, i) => (
            <span key={i} className={`${block} h-11 rounded-full`} style={{ width: `${w * 4}px` }} />
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-3">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className={`${block} h-24 sm:h-28`} />
          ))}
        </div>
        <div className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`${block} h-24 rounded-3xl`} />
          ))}
        </div>
        <span className="sr-only">Loading classes</span>
      </div>
    );
  }
  if (slots.length === 0) return notice("No classes are open for booking yet.", "Send us a message and we will tell you the next class.");

  const spots = Number(v.spots) || 1;
  const price = chosen?.price ? chosen.price * spots : null;
  const ask = !deposit ? 0 : deposit.percent && price ? Math.round((price * deposit.percent) / 100) : deposit.amount;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!chosen) return;
    setBusy(true);
    setProblem("");
    // Optimistic: the next step opens at once, and the slots are taken off the list, while the studio answers. If it says no,
    // everything goes back and the reason is shown on the form.
    const before = slots;
    setSent({ slot: chosen, spots, pay: ask > 0 ? { amount: ask, payBy: null, accounts: [] } : null, pending: true });
    setSlots((now) => now && now.map((s) => (s.key === chosen.key ? { ...s, spotsLeft: Math.max(0, s.spotsLeft - spots) } : s)));
    try {
      const r = await fetch(`${bookingApi}/api/booking/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, spots, sessionKey: chosen.key, agreed }),
      });
      const j = await r.json();
      if (j.ok) {
        remember(keep ? { customerName: v.customerName, phone: v.phone, email: v.email } : null);
        setSent({ slot: chosen, spots, pay: j.data?.pay ?? null, ref: j.data?.ref });
        setAgreed(false);
        load();
      } else {
        setSent(null);
        setSlots(before);
        setProblem(j.message);
        load();
      }
    } catch {
      setSent(null);
      setSlots(before);
      setProblem("We could not send it. Check your connection and try again.");
    }
    setBusy(false);
  };

  const again = () => {
    setSent(null);
    setPaid(false);
    setChosen(null);
    setStep("pick");
    const saved = recall();
    setV({ ...empty, ...saved });
    setKnown(Boolean(saved));
    setAskEmail(Boolean(saved) && !saved?.email);
  };

  // Three steps when the studio asks for a deposit, otherwise two.
  const paying = Boolean(sent?.pay) || (!sent && Boolean(deposit));
  const steps = paying ? ["Pick a time", "Your details", "Payment"] : ["Pick a time", "Your details"];
  const current = sent ? (sent.pay && !paid ? 2 : steps.length) : step === "pick" ? 0 : 1;

  return (
    <div ref={top} className="scroll-mt-28 sm:scroll-mt-36">
      <div className="mb-10 flex justify-center">
        <Stepper steps={steps} current={current} />
      </div>
      <div key={where}>
        {sent ? (
          <PayStep sent={sent} price={sent.slot.price ? sent.slot.price * sent.spots : null} ask={sent.pay ? sent.pay.amount : 0} messenger={messenger} onAnother={again} onPaid={() => setPaid(true)} onUnpaid={() => setPaid(false)} />
        ) : step === "details" && chosen ? (
          <DetailsStep
            slot={chosen}
            v={v}
            setV={setV}
            known={known}
            setKnown={setKnown}
            askEmail={askEmail}
            keep={keep}
            setKeep={setKeep}
            more={more}
            setMore={setMore}
            agreed={agreed}
            setAgreed={setAgreed}
            busy={busy}
            problem={problem}
            deposit={deposit}
            ask={ask}
            price={price}
            onBack={back}
            onSubmit={send}
          />
        ) : (
          <div className={enter}>
            <PickStep slots={slots} gone={gone} picked={picked} only={only} setOnly={setOnly} day={day} setDay={setDay} week={week} setWeek={setWeek} onPick={pick} />
          </div>
        )}
      </div>
    </div>
  );
}
