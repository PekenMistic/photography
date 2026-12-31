"use client"

import { useMemo, useState } from "react"
import { Edit, Plus, Trash2 } from "lucide-react"
import ImageUploadField from "@/components/admin/ImageUploadField"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useLuxuryToast } from "@/components/ui/luxury-toast"
import { useDatabase, type Service } from "@/lib/database-context"
import { formatPrice, serviceCategories } from "@/lib/site"

const inputClass = "h-11 rounded-xl border-input bg-background text-sm"

interface ServiceForm {
  name: string
  description: string
  priceFrom: string
  duration: string
  features: string
  category: string
  imageUrl: string
  popular: boolean
  active: boolean
}

const emptyForm: ServiceForm = {
  name: "",
  description: "",
  priceFrom: "",
  duration: "",
  features: "",
  category: "",
  imageUrl: "",
  popular: false,
  active: true,
}

function toForm(service: Service): ServiceForm {
  return {
    name: service.name,
    description: service.description || "",
    priceFrom:
      service.priceFrom !== undefined && service.priceFrom !== null
        ? String(service.priceFrom)
        : "",
    duration: service.duration || "",
    features: (service.features || []).join("\n"),
    category: service.category || "",
    imageUrl: service.imageUrl || "",
    popular: Boolean(service.popular),
    active: Boolean(service.active),
  }
}

function ServiceFormFields({
  data,
  onChange,
}: {
  data: ServiceForm
  onChange: (next: ServiceForm) => void
}) {
  const set = <K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="service-name">Nama layanan *</Label>
        <Input
          id="service-name"
          value={data.name}
          onChange={(event) => set("name", event.target.value)}
          maxLength={120}
          placeholder="Mis. Paket Wedding Intimate"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="service-description">Deskripsi</Label>
        <Textarea
          id="service-description"
          value={data.description}
          onChange={(event) => set("description", event.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Ceritakan cakupan dan suasana layanan ini."
          className="min-h-[90px] resize-y rounded-xl border-input bg-background text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="service-price">Harga mulai (Rp)</Label>
          <Input
            id="service-price"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={data.priceFrom}
            onChange={(event) => set("priceFrom", event.target.value)}
            placeholder="Mis. 2500000"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="service-duration">Durasi</Label>
          <Input
            id="service-duration"
            value={data.duration}
            onChange={(event) => set("duration", event.target.value)}
            maxLength={100}
            placeholder="Mis. 6 jam"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="service-category">Kategori</Label>
          <Select value={data.category} onValueChange={(value) => set("category", value)}>
            <SelectTrigger id="service-category" className={inputClass}>
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {serviceCategories.map((category) => (
                <SelectItem key={category.name} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col justify-end gap-2">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={data.popular}
              onChange={(event) => set("popular", event.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Tandai sebagai populer
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={data.active}
              onChange={(event) => set("active", event.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Tampilkan di situs
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="service-features">Fitur (satu per baris)</Label>
        <Textarea
          id="service-features"
          value={data.features}
          onChange={(event) => set("features", event.target.value)}
          rows={4}
          placeholder={"Sesi foto 6 jam\n200 foto diedit\nAlbum 20×30 cm"}
          className="min-h-[100px] resize-y rounded-xl border-input bg-background text-sm"
        />
      </div>

      <ImageUploadField value={data.imageUrl} onChange={(url) => set("imageUrl", url)} />
    </div>
  )
}

export default function ServicesManager() {
  const { services, addService, updateService, deleteService } = useDatabase()
  const toast = useLuxuryToast()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [form, setForm] = useState<ServiceForm>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const sorted = useMemo(
    () => [...services].sort((a, b) => a.name.localeCompare(b.name)),
    [services],
  )

  const payloadFromForm = () => {
    const price = form.priceFrom.trim()
    return {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      priceFrom: price ? Number(price) : undefined,
      duration: form.duration.trim() || undefined,
      features: form.features
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean),
      category: form.category || undefined,
      imageUrl: form.imageUrl.trim() || undefined,
      popular: form.popular,
      active: form.active,
    }
  }

  const handleAdd = async () => {
    if (!form.name.trim()) {
      toast.error("Nama layanan wajib diisi")
      return
    }
    setSubmitting(true)
    try {
      await addService(payloadFromForm())
      setIsAddOpen(false)
      setForm(emptyForm)
      toast.success("Layanan ditambahkan", `"${form.name.trim()}" sudah tampil di halaman layanan.`)
    } catch {
      toast.error("Gagal menambahkan layanan")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!editing || !form.name.trim()) {
      toast.error("Nama layanan wajib diisi")
      return
    }
    setSubmitting(true)
    try {
      await updateService(editing.id, payloadFromForm())
      setEditing(null)
      toast.success("Layanan diperbarui")
    } catch {
      toast.error("Gagal memperbarui layanan")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteService(deleteTarget.id)
      setDeleteTarget(null)
      toast.success("Layanan dihapus")
    } catch {
      toast.error("Gagal menghapus layanan")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">
            {services.length > 0 ? `${services.length} layanan tersimpan` : "Belum ada layanan"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Layanan aktif tampil sebagai kartu di halaman Layanan dan beranda. Bila kosong, situs
            menampilkan enam jenis sesi bawaan.
          </p>
        </div>
        <button
          type="button"
          className="btn-accent flex-shrink-0 px-4 py-2.5 text-sm"
          onClick={() => {
            setForm(emptyForm)
            setIsAddOpen(true)
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah layanan
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <p className="font-serif text-2xl tracking-tight text-foreground">Daftar layanan masih kosong</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Tambahkan paket atau layanan pertama Anda. Setelah tersimpan, harganya akan tampil di
            kartu layanan dan menjadi pilihan di formulir booking.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {sorted.map((service) => {
            const price = service.priceFrom !== undefined && service.priceFrom !== null
              ? formatPrice(service.priceFrom)
              : null
            return (
              <li
                key={service.id}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground sm:flex-row sm:items-center"
              >
                {service.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.imageUrl}
                    alt=""
                    className="h-24 w-full rounded-xl object-cover sm:w-36"
                    loading="lazy"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl tracking-tight text-foreground">{service.name}</h3>
                    {service.popular && (
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Populer
                      </span>
                    )}
                    <span
                      className={
                        service.active
                          ? "rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
                          : "rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                      }
                    >
                      {service.active ? "Tampil" : "Disembunyikan"}
                    </span>
                  </div>
                  {service.description && (
                    <p className="truncate-2 mt-1 text-sm leading-relaxed text-muted-foreground">
                      {service.description}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {[
                      price ? `Mulai ${price}` : "Harga belum diatur",
                      service.duration,
                      service.category,
                      (service.features || []).length > 0
                        ? `${(service.features || []).length} fitur`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <div className="flex flex-shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm(toForm(service))
                      setEditing(service)
                    }}
                    className="btn-outline px-3 py-2 text-xs"
                    aria-label={`Ubah layanan ${service.name}`}
                  >
                    <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(service)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-destructive/40 px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                    aria-label={`Hapus layanan ${service.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl tracking-tight">Tambah layanan</DialogTitle>
            <DialogDescription>
              Isi detail layanan. Kolom harga dan fitur boleh dikosongkan.
            </DialogDescription>
          </DialogHeader>
          <ServiceFormFields data={form} onChange={setForm} />
          <div className="flex gap-3 border-t border-border pt-4">
            <button type="button" className="btn-accent" onClick={handleAdd} disabled={submitting}>
              {submitting ? "Menyimpan..." : "Simpan layanan"}
            </button>
            <button type="button" className="btn-outline" onClick={() => setIsAddOpen(false)}>
              Batal
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl tracking-tight">Ubah layanan</DialogTitle>
            <DialogDescription>Perbarui detail untuk &ldquo;{editing?.name}&rdquo;.</DialogDescription>
          </DialogHeader>
          <ServiceFormFields data={form} onChange={setForm} />
          <div className="flex gap-3 border-t border-border pt-4">
            <button type="button" className="btn-accent" onClick={handleEdit} disabled={submitting}>
              {submitting ? "Menyimpan..." : "Simpan perubahan"}
            </button>
            <button type="button" className="btn-outline" onClick={() => setEditing(null)}>
              Batal
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl tracking-tight">Hapus layanan?</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen dari daftar layanan.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90"
            >
              Hapus
            </button>
            <button type="button" className="btn-outline flex-1 justify-center" onClick={() => setDeleteTarget(null)}>
              Batal
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
