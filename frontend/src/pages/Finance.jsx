import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate, fmtMoney, EmptyState } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { CreditCard, Download } from "lucide-react";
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
        <TabsList data-testid="fin-tabs" className="flex-wrap h-auto"><TabsTrigger value="ledger">Ledger</TabsTrigger><TabsTrigger value="plan">Payment Plan</TabsTrigger><TabsTrigger value="aid">Financial Aid</TabsTrigger><TabsTrigger value="docs">Tax Documents</TabsTrigger></TabsList>

        <TabsContent value="ledger" className="mt-5"><Card testid="fin-ledger">
          <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground border-b"><th className="pb-2">Date</th><th className="pb-2">Description</th><th className="pb-2 text-right">Amount</th></tr></thead>
            <tbody>{data.ledger.map((l, i) => <tr key={i} className="border-b last:border-0"><td className="py-2 text-muted-foreground">{l.date}</td><td>{l.desc}</td><td className={`text-right font-medium ${l.amount < 0 ? "text-emerald-600" : "text-slate-800"}`}>{l.amount < 0 ? "-" : ""}{fmtMoney(Math.abs(l.amount))}</td></tr>)}</tbody></table>
        </Card></TabsContent>

        <TabsContent value="plan" className="mt-5"><Card title={data.plan.name} testid="fin-plan"><div className="space-y-2">{data.plan.installments.map((ins) => (
          <div key={ins.n} className="flex items-center justify-between border-b last:border-0 py-2"><div><p className="text-sm font-medium">Installment {ins.n}</p><p className="text-xs text-muted-foreground">Due {ins.due}</p></div><div className="flex items-center gap-3"><span className="text-sm font-medium">{fmtMoney(ins.amount)}</span>{ins.status === "paid" ? <Tag color="green">Paid</Tag> : <PayDialog onDone={reload} amount={ins.amount} installment={ins.n} label="Pay" />}</div></div>
        ))}</div></Card></TabsContent>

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

function PayDialog({ onDone, amount, installment, label }) {
  const [open, setOpen] = useState(false); const [amt, setAmt] = useState(amount || ""); const [receipt, setReceipt] = useState(null); const [busy, setBusy] = useState(false);
  const pay = async () => { setBusy(true); try { const { data } = await api.post("/finance/pay", { amount: Number(amt), installment, desc: installment ? `Payment Plan Installment ${installment}` : "Online Payment (Demo)" }); setReceipt(data); toast.success("Payment processed (demo)"); onDone(); } catch (e) { toast.error("Payment failed"); } finally { setBusy(false); } };
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setReceipt(null); setAmt(amount || ""); } }}>
      <DialogTrigger asChild>{label ? <Button size="sm" className="ald-navy text-white h-7" data-testid={`pay-installment-${installment}`}>{label}</Button> : <Button className="ald-navy text-white mt-2" data-testid="pay-btn"><CreditCard className="h-4 w-4 mr-2" />Pay Now</Button>}</DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Make a Payment</DialogTitle></DialogHeader>
        {receipt ? (
          <div className="text-center py-4" data-testid="pay-receipt"><div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 text-2xl">✓</div><p className="font-semibold text-primary">Payment Successful</p><p className="text-sm text-muted-foreground mt-1">{fmtMoney(receipt.amount)} · {receipt.date}</p><p className="text-xs text-muted-foreground">Receipt {receipt.receipt}</p><Button variant="outline" className="mt-4" onClick={() => setOpen(false)}>Close</Button></div>
        ) : (
          <><p className="text-xs text-muted-foreground">This is a simulated demo payment. No real card data is collected.</p>
            <div><Label>Amount (USD)</Label><Input type="number" value={amt} onChange={(e) => setAmt(e.target.value)} className="mt-1" data-testid="pay-amount" /></div>
            <div><Label>Card</Label><Input value="Demo Card •••• 4242" disabled className="mt-1" /></div>
            <DialogFooter><Button className="ald-navy text-white" onClick={pay} disabled={busy || !amt} data-testid="pay-confirm">Pay {amt ? fmtMoney(Number(amt)) : ""}</Button></DialogFooter></>
        )}
      </DialogContent>
    </Dialog>
  );
}
