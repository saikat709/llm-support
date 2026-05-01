"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
    Plus, 
    Upload, 
    Trash2, 
    Edit, 
    User,
    Search,
    ChevronRight,
    Loader2
} from "lucide-react";
import { createParticipant, deleteParticipant, bulkUploadParticipants, updateParticipant } from "@/app/admin/participants/actions";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type ParticipantRow = {
    id: string;
    name: string;
    username: string;
    createdAt: Date;
    _count: {
        conversations: number;
    };
};

export default function ParticipantsClient({ participants }: { participants: ParticipantRow[] }) {
    const [search, setSearch] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [bulkStatus, setBulkStatus] = useState<"idle" | "loading">("idle");
const [bulkPreview, setBulkPreview] = useState<{ name: string; username: string }[] | null>(null);
    const [editingParticipant, setEditingParticipant] = useState<ParticipantRow | null>(null);

    const filteredParticipants = participants.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) || 
        p.username.toLowerCase().includes(search.toLowerCase())
    );

    const handleAdd = async (e: FormEvent) => {
        e.preventDefault();
        await createParticipant({ name, username });
        setName("");
        setUsername("");
        setIsAddModalOpen(false);
    };

    const handleBulkUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setBulkStatus("loading");

        try {
            const extension = file.name.split(".").pop()?.toLowerCase();

            if (extension === "xls" || extension === "xlsx") {
                const { read, utils } = await import("xlsx");
                const arrayBuffer = await file.arrayBuffer();
                const workbook = read(arrayBuffer, { type: "array" });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = utils.sheet_to_json<Record<string, string>>(firstSheet, { defval: "" });
                const data = rows.map((row) => ({
                    name: row.name || row.Name || row.fullName || row.FullName || "",
                    username: row.username || row.Username || row.handle || row.Handle || "",
                })).filter((row) => row.name.trim());
                setBulkPreview(data);
                return;
            } else {
                const text = await file.text();
                const lines = text.split("\n").filter(line => line.trim());
                const data = lines.slice(1).map(line => {
                    const [rowName, rowUsername] = line.split(",").map(s => s.trim());
                    return { name: rowName, username: rowUsername };
                }).filter((row) => row.name);
                setBulkPreview(data);
                return;
            }

            setIsBulkModalOpen(false);
        } finally {
            setBulkStatus("idle");
        }
    };

    const handleEdit = async (e: FormEvent) => {
        e.preventDefault();
        if (!editingParticipant) return;

        await updateParticipant(editingParticipant.id, { name, username });
        setName("");
        setUsername("");
        setEditingParticipant(null);
        setIsEditModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                        placeholder="Search participants..." 
                        className="pl-10 bg-[#0c1614] border-teal-400/10 text-white focus:border-teal-400"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-3">
                    <Dialog open={isBulkModalOpen} onOpenChange={setIsBulkModalOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="border-teal-400/10 hover:bg-teal-400/10 text-teal-400">
                                <Upload className="w-4 h-4 mr-2" />
                                Bulk Upload
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-[#0c1614] border-teal-400/10 text-white">
                            <DialogHeader>
                                <DialogTitle>Bulk Upload Participants</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <p className="text-sm text-gray-400">
  Upload a CSV or XLS/XLSX file with <b>name</b> and optional <b>username</b> columns.<br/>
  <span className='block mt-2'>
    <b>Sample CSV:</b><br/>
    <code className='bg-[#101f1c] p-2 rounded block mt-1'>name,username<br/>John Doe,johndoe<br/>Jane Smith,janesmith</code>
  </span>
  <span className='block mt-2 text-xs text-gray-500'>You can edit all fields in the preview before saving.</span>
</p>
                                <Input 
                                    type="file" 
                                    accept=".csv,.xls,.xlsx" 
                                    onChange={handleBulkUpload}
                                    className="bg-[#101f1c] border-teal-400/10"
                                />
                                {bulkStatus === "loading" && (
    <div className="flex items-center gap-2 text-sm text-gray-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        Uploading participants...
    </div>
)}

{bulkPreview && (
  <div className="mt-4">
    <div className="mb-2 text-xs text-gray-400">Preview and edit before saving:</div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Username</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bulkPreview.map((row, idx) => (
          <TableRow key={idx}>
            <TableCell>
              <Input value={row.name} onChange={e => {
                const updated = [...bulkPreview];
                updated[idx].name = e.target.value;
                setBulkPreview(updated);
              }} className="bg-[#101f1c] border-teal-400/10" />
            </TableCell>
            <TableCell>
              <Input value={row.username} onChange={e => {
                const updated = [...bulkPreview];
                updated[idx].username = e.target.value;
                setBulkPreview(updated);
              }} className="bg-[#101f1c] border-teal-400/10" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    <div className="flex gap-2 mt-4">
      <Button onClick={async () => {
        setBulkStatus("loading");
        await bulkUploadParticipants(bulkPreview);
        setBulkPreview(null);
        setIsBulkModalOpen(false);
        setBulkStatus("idle");
      }} className="bg-teal-400 text-[#050e0c]">Save All</Button>
      <Button variant="outline" onClick={() => setBulkPreview(null)} className="border-teal-400/10 text-teal-400">Cancel</Button>
    </div>
  </div>
)}
</div>
</DialogContent>
                    </Dialog>

                    <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Participant
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-[#0c1614] border-teal-400/10 text-white">
                            <DialogHeader>
                                <DialogTitle>Add New Participant</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleAdd} className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Full Name</label>
                                    <Input 
                                        required 
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="John Doe" 
                                        className="bg-[#101f1c] border-teal-400/10"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Username (Optional)</label>
                                    <Input 
                                        value={username}
                                        onChange={e => setUsername(e.target.value)}
                                        placeholder="johndoe" 
                                        className="bg-[#101f1c] border-teal-400/10"
                                    />
                                    <p className="text-xs text-gray-500">If left empty, a username will be auto-assigned.</p>
                                </div>
                                <Button type="submit" className="w-full bg-teal-400 text-[#050e0c]">Create Participant</Button>
                            </form>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                        <DialogContent className="bg-[#0c1614] border-teal-400/10 text-white">
                            <DialogHeader>
                                <DialogTitle>Edit Participant</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleEdit} className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Full Name</label>
                                    <Input 
                                        required 
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="John Doe" 
                                        className="bg-[#101f1c] border-teal-400/10"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Username</label>
                                    <Input 
                                        value={username}
                                        onChange={e => setUsername(e.target.value)}
                                        placeholder="johndoe" 
                                        className="bg-[#101f1c] border-teal-400/10"
                                    />
                                    <p className="text-xs text-gray-500">Leave blank to auto-assign a new username.</p>
                                </div>
                                <Button type="submit" className="w-full bg-teal-400 text-[#050e0c]">Save changes</Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="bg-[#0c1614] border border-teal-400/10 rounded-2xl overflow-hidden shadow-xl">
                <Table>
                    <TableHeader className="bg-white/5">
                        <TableRow className="border-teal-400/10 hover:bg-transparent">
                            <TableHead className="text-gray-400">Participant</TableHead>
                            <TableHead className="text-gray-400">Username</TableHead>
                            <TableHead className="text-gray-400">Conversations</TableHead>
                            <TableHead className="text-gray-400">Joined</TableHead>
                            <TableHead className="text-right text-gray-400">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredParticipants.map((p) => (
                            <TableRow key={p.id} className="border-teal-400/10 hover:bg-white/5 transition-colors">
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-teal-400/10 flex items-center justify-center text-teal-400">
                                            <User className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium">{p.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-gray-400">@{p.username}</TableCell>
                                <TableCell>
                                    <span className="px-2 py-1 rounded-full bg-white/5 text-xs text-teal-400 border border-teal-400/20">
                                        {p._count.conversations} chats
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-400 text-sm">
                                    {new Date(p.createdAt).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-gray-400 hover:text-teal-400 hover:bg-teal-400/10"
                                            onClick={() => {
                                                setEditingParticipant(p);
                                                setName(p.name);
                                                setUsername(p.username);
                                                setIsEditModalOpen(true);
                                            }}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="text-gray-400 hover:text-red-400 hover:bg-red-400/10"
                                            onClick={() => deleteParticipant(p.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                        <Link href={`/admin/participants/${p.id}`}>
                                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10">
                                                <ChevronRight className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {filteredParticipants.length === 0 && (
                    <div className="p-12 text-center">
                        <p className="text-gray-500 italic">No participants found.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
