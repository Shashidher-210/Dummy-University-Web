import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

const Field = ({ label, value }) => (<div className="flex justify-between gap-4 py-2 border-b last:border-0 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium text-slate-800 text-right">{value || "—"}</span></div>);

export default function Profile() {
  const { data, loading, reload } = useApi("/profile");
  const [form, setForm] = useState({});
  useEffect(() => { if (data?.profile) setForm({ preferred_name: data.profile.preferred_name, pronouns: data.profile.pronouns, personal_email: data.profile.personal_email, phone: data.profile.phone, alt_phone: data.profile.alt_phone }); }, [data]);
  if (loading) return <Loading rows={5} />;
  const p = data.profile;

  const save = async () => { await api.put("/profile", form); toast.success("Profile updated"); reload(); };

  return (
    <div>
      <PageHeader title="My Profile" description="Review your student record and update permitted information." crumbs={["Profile"]} />
      <div className="flex items-center gap-4 mb-6">
        <Avatar className="h-16 w-16"><AvatarImage src={p.photo} /><AvatarFallback>AR</AvatarFallback></Avatar>
        <div><h2 className="text-xl font-bold text-primary">{p.legal_name}</h2><p className="text-sm text-muted-foreground">{p.student_id} · {p.program}</p><div className="mt-1 flex gap-2"><Tag color="green">{p.academic_standing}</Tag><Tag color="blue">{p.student_type}</Tag></div></div>
      </div>
      <Tabs defaultValue="academic">
        <TabsList className="flex-wrap h-auto" data-testid="profile-tabs"><TabsTrigger value="academic">Academic</TabsTrigger><TabsTrigger value="personal">Personal</TabsTrigger><TabsTrigger value="emergency">Emergency</TabsTrigger><TabsTrigger value="edit">Edit</TabsTrigger></TabsList>

        <TabsContent value="academic" className="mt-5 grid sm:grid-cols-2 gap-6">
          <Card title="Program"><Field label="Degree Level" value={p.degree_level} /><Field label="Program" value={p.program} /><Field label="Concentration" value={p.concentration} /><Field label="School" value={p.school} /><Field label="Catalog Year" value={p.catalog_year} /></Card>
          <Card title="Standing"><Field label="Enrollment" value={p.enrollment_status} /><Field label="GPA" value={p.gpa} /><Field label="Credits Completed" value={p.completed_credits} /><Field label="Expected Graduation" value={p.expected_graduation} /><Field label="Advisor" value={p.advisor} /></Card>
        </TabsContent>

        <TabsContent value="personal" className="mt-5 grid sm:grid-cols-2 gap-6">
          <Card title="Contact"><Field label="Legal Name" value={p.legal_name} /><Field label="Preferred Name" value={p.preferred_name} /><Field label="Pronouns" value={p.pronouns} /><Field label="University Email" value={p.university_email} /><Field label="Personal Email" value={p.personal_email} /><Field label="Phone" value={p.phone} /></Card>
          <Card title="Address"><Field label="Physical" value={`${p.address.line1}, ${p.address.city}, ${p.address.state} ${p.address.zip}`} /><Field label="Verified" value={p.address.verified ? "Yes" : "Pending"} /><Field label="Move-in" value={p.address.move_in} /></Card>
        </TabsContent>

        <TabsContent value="emergency" className="mt-5"><Card title="Emergency Contact" className="max-w-lg"><Field label="Name" value={p.emergency_contact.name} /><Field label="Relationship" value={p.emergency_contact.relationship} /><Field label="Phone" value={p.emergency_contact.phone} /><Field label="Email" value={p.emergency_contact.email} /><Field label="Preferred Language" value={p.emergency_contact.language} /></Card></TabsContent>

        <TabsContent value="edit" className="mt-5"><Card title="Edit Permitted Fields" className="max-w-lg" testid="profile-edit">
          <div className="space-y-4">
            {[["preferred_name", "Preferred Name"], ["pronouns", "Pronouns"], ["personal_email", "Personal Email"], ["phone", "Primary Phone"], ["alt_phone", "Alternate Phone"]].map(([k, l]) => (
              <div key={k}><Label>{l}</Label><Input value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1" data-testid={`edit-${k}`} /></div>
            ))}
            <p className="text-xs text-muted-foreground">Legal name changes require a formal request via Forms &amp; Documents.</p>
            <Button onClick={save} className="ald-navy text-white" data-testid="save-profile">Save Changes</Button>
          </div>
        </Card></TabsContent>
      </Tabs>
    </div>
  );
}
