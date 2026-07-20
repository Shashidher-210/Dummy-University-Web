import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate, fmtMoney, EmptyState } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { CreditCard, Download, Wallet, Trash2, Plus, Landmark } from "lucide-react";
import { toast } from "sonner";
import { downloadFile } from "@/lib/api";

export default function Finance() {
  const { data, loading, reload } = useApi("/finance");
  if (loading) return <Loading rows={5} />;
  if (data?.empty) return <><PageHeader title="Financial Services" crumbs={["Money"]} /><EmptyState text="No account activity for this account." /></>;

  return (
    <div>
      <PageHeader title="Student Account" description="Your balance, ledger, payment plan and financial aid." crumbs={["Money", "Financial Services"]} />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl ald-navy text-white p-5" data-testid="fin-balance"><p className="text-white/70 text-xs">Current Balance</p><p className="text-3xl font-bold mt-1">{fmtMoney(data.balance)}</p><p className="text-xs text-white/70 mt-1">Due {fmtDate(data.due_date)}</p></div>
        <div className="rounded-xl bg-card border p-5"><p className="text-muted-foreground text-xs">Payment Plan</p><p className="text-2xl font-bold text-primary mt-1">{fmtMoney(data.plan.paid)}</p><p className="text-xs text-muted-foreground mt-1">of {fmtMoney(data.plan.total)} paid</p></div>
        <div className="rounded-xl bg-card border p-5 flex flex-col justify-between"><div><p className="text-muted-foreground text-xs">Make a Payment</p><p className="text-xs text-muted-foreground mt-1">Demo — no real card data collected.</p></div><PayDialog onDone={reload} /></div>
      </div>

      <Tabs defaultValue="ledger">
        <TabsList data-testid="fin-tabs" className="flex-wrap h-auto"><TabsTrigger value="ledger">Ledger</TabsTrigger><TabsTrigger value="plan">Payment Plan</TabsTrigger><TabsTrigger value="methods">Payment Methods</TabsTrigger><TabsTrigger value="aid">Financial Aid</TabsTrigger><TabsTrigger value="docs">Tax Documents</TabsTrigger></TabsList>

        <TabsContent value="ledger" className="mt-5"><Card testid="fin-ledger">
          <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground border-b"><th className="pb-2">Date</th><th className="pb-2">Description</th><th className="pb-2 text-right">Amount</th></tr></thead>
            <tbody>{data.ledger.map((l, i) => <tr key={i} className="border-b last:border-0"><td className="py-2 text-muted-foreground">{l.date}</td><td>{l.desc}</td><td className={`text-right font-medium ${l.amount < 0 ? "text-emerald-600" : "text-slate-800"}`}>{l.amount < 0 ? "-" : ""}{fmtMoney(Math.abs(l.amount))}</td></tr>)}</tbody></table>
        </Card></TabsContent>

        <TabsContent value="plan" className="mt-5"><Card title={data.plan.name} testid="fin-plan"><div className="space-y-2">{data.plan.installments.map((ins) => (
          <div key={ins.n} className="flex items-center justify-between border-b last:border-0 py-2"><div><p className="text-sm font-medium">Installment {ins.n}</p><p className="text-xs text-muted-foreground">Due {ins.due}</p></div><div className="flex items-center gap-3"><span className="text-sm font-medium">{fmtMoney(ins.amount)}</span>{ins.status === "paid" ? <Tag color="green">Paid</Tag> : <PayDialog onDone={reload} amount={ins.amount} installment={ins.n} label="Pay" />}</div></div>
        ))}</div></Card></TabsContent>

        <TabsContent value="methods" className="mt-5"><PaymentMethods /></TabsContent>

        <TabsContent value="aid" className="mt-5"><Card testid="fin-aid"><div className="space-y-3">{data.aid.map((a, i) => (
          <div key={i} className="rounded-lg border p-4"><div className="flex justify-between"><p className="font-semibold text-primary text-sm">{a.name}</p><Tag color="green">{a.status}</Tag></div><div className="grid grid-cols-3 gap-2 mt-2 text-xs"><div><p className="text-muted-foreground">Awarded</p><p className="font-medium">{fmtMoney(a.awarded)}</p></div><div><p className="text-muted-foreground">Accepted</p><p className="font-medium">{fmtMoney(a.accepted)}</p></div><div><p className="text-muted-foreground">Disbursed</p><p className="font-medium">{fmtMoney(a.disbursed)}</p></div></div></div>
        ))}</div></Card></TabsContent>

        <TabsContent value="docs" className="mt-5"><Card testid="fin-docs"><div className="space-y-2">{data.tax_documents.map((d) => (
          <div key={d.id} className="flex justify-between items-center border-b last:border-0 py-2.5"><div><p className="text-sm font-medium">{d.form}</p><p className="text-xs text-muted-foreground">Tax year {d.year} · Fictional sample</p></div><Button size="sm" variant="outline" onClick={async () => { const t = toast.loading("Generating document…"); try { await downloadFile(`/documents/sample?filename=Aldenwood_1098T_${d.year}_Sample.pdf&title=${encodeURIComponent(d.form)}&kind=Tax Document`, "tax.pdf"); toast.success("Document downloaded", { id: t }); } catch { toast.error("Download failed", { id: t }); } }} data-testid={`tax-${d.id}`}><Download className="h-3.5 w-3.5 mr-1.5" />Download</Button></div>
        ))}</div></Card></TabsContent>
      </Tabs>
    </div>
  );
}

const CARD_BRAND = (num) => { num = (num || "").replace(/\D/g, ""); if (num.startsWith("4")) return "Visa"; if (/^(5|2)/.test(num)) return "Mastercard"; if (num.startsWith("3")) return "Amex"; if (num.startsWith("6")) return "Discover"; return "Card"; };

function MethodForm({ form, setForm }) {
  const TYPES = [["credit", "Credit Card", CreditCard], ["debit", "Debit Card", Landmark], ["paypal", "PayPal", Wallet]];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {TYPES.map(([t, l, Icon]) => (
          <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} data-testid={`paytype-${t}`}
            className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors ${form.type === t ? "border-accent bg-accent/10 text-primary" : "border-border text-slate-600 hover:border-accent"}`}>
            <Icon className="h-5 w-5" />{l}
          </button>
        ))}
      </div>
      {form.type === "paypal" ? (
        <div><Label>PayPal email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="mt-1" data-testid="pp-email" /><p className="text-xs text-muted-foreground mt-1">You'll be redirected to PayPal to approve (simulated in demo).</p></div>
      ) : (
        <>
          <div><Label>Cardholder name</Label><Input value={form.holder} onChange={(e) => setForm({ ...form, holder: e.target.value })} placeholder="Name on card" className="mt-1" data-testid="card-holder" /></div>
          <div><Label>Card number</Label><Input value={form.card_number} onChange={(e) => setForm({ ...form, card_number: e.target.value })} placeholder="4242 4242 4242 4242" inputMode="numeric" className="mt-1" data-testid="card-number" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Expiry</Label><Input value={form.exp} onChange={(e) => setForm({ ...form, exp: e.target.value })} placeholder="MM/YY" className="mt-1" data-testid="card-exp" /></div>
            <div><Label>CVC</Label><Input value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value })} placeholder="123" inputMode="numeric" className="mt-1" data-testid="card-cvc" /></div>
          </div>
        </>
      )}
      <div><Label>Nickname for this {form.type === "paypal" ? "account" : "card"}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={form.type === "paypal" ? "e.g. My PayPal" : "e.g. Personal Visa"} className="mt-1" data-testid="method-name" /></div>
    </div>
  );
}

const emptyMethod = { type: "credit", name: "", holder: "", card_number: "", exp: "", cvc: "", email: "" };

function PaymentMethods() {
  const { data, loading, reload } = useApi("/finance/methods");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyMethod);
  const [busy, setBusy] = useState(false);
  const methods = data?.methods || [];

  const add = async () => {
    setBusy(true);
    try { await api.post("/finance/methods", form); toast.success("Payment method saved"); setOpen(false); setForm(emptyMethod); reload(); }
    catch { toast.error("Could not save method"); } finally { setBusy(false); }
  };
  const remove = async (id) => { await api.delete(`/finance/methods/${id}`); toast.success("Removed"); reload(); };
  const valid = form.type === "paypal" ? form.email.includes("@") : form.card_number.replace(/\D/g, "").length >= 12 && form.exp;

  return (
    <Card title="Saved Payment Methods" testid="payment-methods"
      action={<Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm" className="ald-navy text-white" data-testid="add-method-btn"><Plus className="h-4 w-4 mr-1.5" />Add Method</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Add Payment Method</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">Demo only — card numbers are never stored; we keep only the last 4 digits and your nickname.</p>
          <MethodForm form={form} setForm={setForm} />
          <DialogFooter><Button className="ald-navy text-white" onClick={add} disabled={busy || !valid} data-testid="save-method-confirm">Save Method</Button></DialogFooter>
        </DialogContent></Dialog>}>
      {loading ? <Loading rows={2} /> : methods.length === 0 ? <EmptyState text="No saved payment methods. Add a card or PayPal account to check out faster." /> : (
        <div className="space-y-2">{methods.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-lg border p-3" data-testid={`method-${m.id}`}>
            <div className="flex items-center gap-3">
              {m.type === "paypal" ? <Wallet className="h-5 w-5 text-primary" /> : m.type === "debit" ? <Landmark className="h-5 w-5 text-primary" /> : <CreditCard className="h-5 w-5 text-primary" />}
              <div><p className="text-sm font-medium text-slate-800">{m.name}</p><p className="text-xs text-muted-foreground">{m.label}{m.exp ? ` · exp ${m.exp}` : ""}</p></div>
            </div>
            <Button size="sm" variant="ghost" className="text-red-600 h-8" onClick={() => remove(m.id)} data-testid={`remove-method-${m.id}`}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}</div>
      )}
    </Card>
  );
}

function PayDialog({ onDone, amount, installment, label }) {
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState(amount || "");
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [methods, setMethods] = useState([]);
  const [selected, setSelected] = useState("new");
  const [form, setForm] = useState(emptyMethod);
  const [saveMethod, setSaveMethod] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.get("/finance/methods").then((r) => {
      const list = r.data.methods || [];
      setMethods(list);
      setSelected(list.length ? list[0].id : "new");
    });
  }, [open]);

  const buildNewLabel = () => {
    if (form.type === "paypal") return `PayPal · ${form.email}`;
    const last4 = form.card_number.replace(/\D/g, "").slice(-4) || "0000";
    return `${CARD_BRAND(form.card_number)} ${form.type === "debit" ? "Debit" : "Credit"} •••• ${last4}`;
  };

  const pay = async () => {
    setBusy(true);
    try {
      let methodLabel;
      if (selected !== "new") {
        methodLabel = (methods.find((m) => m.id === selected) || {}).label;
      } else {
        methodLabel = buildNewLabel();
        if (saveMethod) { try { await api.post("/finance/methods", form); } catch {} }
      }
      const { data } = await api.post("/finance/pay", { amount: Number(amt), installment, method_label: methodLabel, desc: installment ? `Payment Plan Installment ${installment}` : "Online Payment (Demo)" });
      setReceipt(data);
      toast.success("Payment processed (demo)");
      onDone();
    } catch { toast.error("Payment failed"); } finally { setBusy(false); }
  };

  const newValid = form.type === "paypal" ? form.email.includes("@") : form.card_number.replace(/\D/g, "").length >= 12 && form.exp;
  const canPay = amt > 0 && (selected !== "new" || newValid);

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setReceipt(null); setAmt(amount || ""); setForm(emptyMethod); setSaveMethod(false); } }}>
      <DialogTrigger asChild>{label ? <Button size="sm" className="ald-navy text-white h-7" data-testid={`pay-installment-${installment}`}>{label}</Button> : <Button className="ald-navy text-white mt-2" data-testid="pay-btn"><CreditCard className="h-4 w-4 mr-2" />Pay Now</Button>}</DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Make a Payment</DialogTitle></DialogHeader>
        {receipt ? (
          <div className="text-center py-4" data-testid="pay-receipt"><div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 text-2xl">✓</div><p className="font-semibold text-primary">Payment Successful</p><p className="text-sm text-muted-foreground mt-1">{fmtMoney(receipt.amount)} · {receipt.date}</p><p className="text-xs text-muted-foreground">{receipt.method}</p><p className="text-xs text-muted-foreground">Receipt {receipt.receipt}</p><Button variant="outline" className="mt-4" onClick={() => setOpen(false)} data-testid="receipt-close">Close</Button></div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">This is a simulated demo payment. No real card data is collected.</p>
            <div><Label>Amount (USD)</Label><Input type="number" value={amt} onChange={(e) => setAmt(e.target.value)} className="mt-1" data-testid="pay-amount" /></div>
            <div>
              <Label>Payment method</Label>
              <RadioGroup value={selected} onValueChange={setSelected} className="mt-2 space-y-1.5">
                {methods.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer text-sm" data-testid={`select-method-${m.id}`}>
                    <RadioGroupItem value={m.id} />
                    {m.type === "paypal" ? <Wallet className="h-4 w-4 text-primary" /> : m.type === "debit" ? <Landmark className="h-4 w-4 text-primary" /> : <CreditCard className="h-4 w-4 text-primary" />}
                    <span className="font-medium">{m.name}</span><span className="text-muted-foreground text-xs">{m.label}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer text-sm" data-testid="select-method-new">
                  <RadioGroupItem value="new" /><Plus className="h-4 w-4 text-primary" /><span className="font-medium">Use a new method</span>
                </label>
              </RadioGroup>
            </div>
            {selected === "new" && (
              <div className="rounded-lg bg-slate-50 border p-3">
                <MethodForm form={form} setForm={setForm} />
                <label className="flex items-center gap-2 text-sm mt-3"><Checkbox checked={saveMethod} onCheckedChange={setSaveMethod} data-testid="save-method-check" />Save this {form.type === "paypal" ? "account" : "card"} for next time</label>
              </div>
            )}
            <DialogFooter><Button className="ald-navy text-white" onClick={pay} disabled={busy || !canPay} data-testid="pay-confirm">Pay {amt ? fmtMoney(Number(amt)) : ""}</Button></DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
