'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase';
import { publishAuction } from '@/app/actions/admin';
import { uploadImage } from '@/app/actions/upload';
import { Select } from '@/components/ui/Select';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Camera, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Flame, 
  Sparkles,
  Calendar,
  Clock,
  Car
} from 'lucide-react';

export default function ReviewInspectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const inspectionId = resolvedParams.id;
  const router = useRouter();

  const [inspection, setInspection] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [score, setScore] = useState<number>(92);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('inspections')
          .select(`
            *,
            listings (
              *,
              makes ( name ),
              models ( name )
            )
          `)
          .eq('id', inspectionId)
          .single();

        if (error) throw error;
        setInspection(data);
      } catch (err) {
        console.error('Fetch inspection error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [inspectionId]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      let finalPhotoUrls = [
        'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200',
      ];

      if (photoFile) {
        const formData = new FormData();
        formData.append('file', photoFile);
        const uploadRes = await uploadImage(formData);
        if (uploadRes.success && uploadRes.url) {
          finalPhotoUrls = [uploadRes.url];
          setPhotoUrl(uploadRes.url);
        }
      } else if (inspection?.listings?.images && inspection.listings.images.length > 0) {
        finalPhotoUrls = inspection.listings.images;
      }

      const result = await publishAuction(
        inspection.id,
        inspection.listings.id,
        score,
        durationDays,
        finalPhotoUrls
      );

      if (result.success) {
        router.push('/admin/inspections');
      } else {
        setError(result.message || 'Failed to publish live auction');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!inspection || !inspection.listings) {
    return (
      <div className="slab text-center py-20">
        <p className="text-sm font-bold text-slate-500">Inspection record not found.</p>
        <button
          onClick={() => router.push('/admin/inspections')}
          className="btn-3d mt-4 !px-4 !py-2 !text-xs !font-bold"
        >
          Return to Queue
        </button>
      </div>
    );
  }

  const listing = inspection.listings;
  const carName = `${listing.year} ${listing.makes?.name || ''} ${listing.models?.name || ''} ${listing.variant || ''}`.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-slate-900">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="slab p-2 hover:bg-slate-50 text-slate-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900">Review Autofy Inspection</h1>
          <p className="text-xs text-slate-500">
            Finalize evaluation for <span className="font-bold text-slate-800">{carName}</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Vehicle Summary */}
        <div className="space-y-6">
          <div className="slab p-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-3">
              Listing Summary
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Vehicle</span>
                <span className="font-bold text-slate-800">{carName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">City</span>
                <span className="font-bold text-slate-800">{listing.city}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Demand Price</span>
                <span className="font-extrabold text-[#f0f5f0]">
                  PKR {Number(listing.demand_price).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Reserve Price (Hidden)</span>
                <span className="font-extrabold text-orange-600">
                  PKR {Number(listing.reserve_price || listing.demand_price).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Scheduled Appointment</span>
                <span className="font-medium text-slate-600">
                  {inspection.scheduled_at
                    ? new Date(inspection.scheduled_at).toLocaleString()
                    : 'Not set'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Approval & Auction Settings Form */}
        <div className="md:col-span-2">
          <form
            onSubmit={handlePublish}
            className="slab p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">
                Inspection Report & Auction Settings
              </h3>
              <p className="text-xs text-slate-500">
                Assign Autofy score and choose auction duration to publish live immediately
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Autofy Inspection Score (0 - 100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-bold"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Displays as {(score / 10).toFixed(1)}/10 to buyers</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Auction Duration
                </label>
                <Select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-bold"
                >
                  <option value={3}>3 Days (Flash Auction)</option>
                  <option value={7}>7 Days (Standard)</option>
                  <option value={14}>14 Days (Recommended)</option>
                  <option value={21}>21 Days (Extended)</option>
                </Select>
              </div>
            </div>

            {/* Photo Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Hero Image / Certified Report Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files && setPhotoFile(e.target.files[0])}
                className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
              />
              {photoUrl && (
                <p className="text-[10px] font-bold text-emerald-600 mt-1 truncate">
                  Uploaded: {photoUrl}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting}
                className="btn-3d btn-3d-orange w-full !py-4 !font-black !text-sm disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Publishing Live Auction...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4" />
                    <span>Approve Inspection & Launch Live Auction</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-slate-400 text-center mt-2">
                This marks the inspection as completed and immediately creates an active auction record with live countdown.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
