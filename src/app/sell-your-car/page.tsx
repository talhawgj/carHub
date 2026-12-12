'use client';

import { useToast } from '@/components/ui/Toast';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { createListing } from '@/app/actions/listings';
import { uploadImage } from '@/app/actions/upload';
import { 
  Car, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  UploadCloud, 
  CheckCircle2, 
  Gavel, 
  DollarSign, 
  Layers, 
  Camera,
  X
} from 'lucide-react';

const MAKES = ['Toyota', 'Honda', 'Suzuki', 'KIA', 'Hyundai', 'Changan', 'Haval', 'MG', 'Audi', 'Mercedes-Benz', 'BMW'];
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Sialkot', 'Gujranwala'];
const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);
const CATEGORIES = ['sedan', 'suv', 'hatchback', 'crossover', 'coupe', 'van'];
const CONDITIONS = ['used', 'new', 'refurbished'];
const FUEL_TYPES = ['gasoline', 'hybrid', 'electric', 'diesel'];
const TRANSMISSIONS = ['automatic', 'manual'];

export default function SellYourCarPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear().toString(),
    variant: '',
    city: 'Lahore',
    category: 'sedan',
    mileage: '',
    condition: 'used',
    fuelType: 'gasoline',
    transmission: 'automatic',
    color: '',
    description: '',
    saleType: 'auction',
    demandPrice: '',
    reservePrice: '',
    images: [] as string[],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingImage(true);
    setError('');

    try {
      const files = Array.from(e.target.files);
      for (const file of files) {
        const data = new FormData();
        data.append('file', file);
        const res = await uploadImage(data);
        if (res.success && res.url) {
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, res.url!],
          }));
        }
      }
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!formData.make || !formData.model || !formData.year || !formData.city) {
        setError('Please fill in all vehicle basic details');
        return;
      }
    }
    if (step === 2) {
      if (!formData.mileage) {
        setError('Please enter the current mileage');
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const handleBack = () => {
    setError('');
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('You must be signed in to list a car', 'error');
      router.push('/login');
      return;
    }

    if (!formData.demandPrice) {
      setError('Please provide your demand price');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await createListing(
        {
          ...formData,
          mileage: Number(formData.mileage) || 0,
          demandPrice: Number(formData.demandPrice),
          reservePrice: formData.reservePrice ? Number(formData.reservePrice) : Number(formData.demandPrice),
        }
      );

      if (res.success && res.listingId) {
        // Automatically transition to booking the inspection
        router.push(`/car-inspection/book/${res.listingId}`);
      } else {
        setError(res.message || 'Failed to publish listing');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fast & Transparent Selling</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            List Your Car on CarMandi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
            Get maximum market value through competitive bidding, verified Autofy inspections, and verified buyers.
          </p>
        </div>

        {/* Stepper Progress */}
        <div className="flex items-center justify-between mb-8 px-4 sm:px-8">
          {[
            { num: 1, label: 'Vehicle' },
            { num: 2, label: 'Condition' },
            { num: 3, label: 'Photos' },
            { num: 4, label: 'Pricing' },
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                    step >= s.num
                      ? 'bg-orange-500 text-white shadow-[0_3px_0_#2f8f6e,0_8px_14px_rgba(134,224,188,.35)] -translate-y-0.5'
                      : 'well !rounded-full text-slate-500'
                  }`}
                >
                  {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                </div>
                <span className="text-[10px] font-bold text-slate-600 mt-1 hidden sm:block">
                  {s.label}
                </span>
              </div>
              {idx < 3 && (
                <div
                  className={`flex-1 h-1.5 mx-2 rounded-full transition-all ${
                    step > s.num ? 'bg-orange-500 shadow-[0_2px_0_#2f8f6e]' : 'well !rounded-full'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card Container */}
        <div className="slab !rounded-3xl p-6 sm:p-10">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {error}
            </div>
          )}

          {/* STEP 1: VEHICLE IDENTITY */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-black text-slate-900">Step 1: Vehicle Identity</h2>
                <p className="text-xs text-slate-500">Specify make, model, year, and registration location</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Make / Brand *</label>
                  <select
                    name="make"
                    value={formData.make}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                    required
                  >
                    <option value="">Select Brand</option>
                    {MAKES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Model *</label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    placeholder="e.g. Civic, Corolla, Yaris, Sportage"
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Model Year *</label>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                    required
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Variant / Trim</label>
                  <input
                    type="text"
                    name="variant"
                    value={formData.variant}
                    onChange={handleChange}
                    placeholder="e.g. RS Turbo, ATIV X, VXL"
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Body Type</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium capitalize"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Registration City *</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                  required
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d !px-6 !py-3 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <span>Next: Technical Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: TECHNICAL DETAILS & CONDITION */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-black text-slate-900">Step 2: Condition & Specs</h2>
                <p className="text-xs text-slate-500">Provide mileage, transmission, and mechanical details</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Mileage (km) *</label>
                  <input
                    type="number"
                    name="mileage"
                    value={formData.mileage}
                    onChange={handleChange}
                    placeholder="e.g. 45000"
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Transmission *</label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium capitalize"
                  >
                    {TRANSMISSIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Fuel Type *</label>
                  <select
                    name="fuelType"
                    value={formData.fuelType}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium capitalize"
                  >
                    {FUEL_TYPES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Condition *</label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium capitalize"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Exterior Color</label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="e.g. Silver Metallic, Pearl White"
                    className="form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Vehicle Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Mention history, key accessories, dealership warranty, original paint status, and modifications..."
                  className="form-input w-full !p-3 !text-xs !font-medium"
                />
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-3d btn-3d-white !px-5 !py-2.5 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d !px-6 !py-3 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <span>Next: Photos</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PHOTOS */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-black text-slate-900">Step 3: Vehicle Photos</h2>
                <p className="text-xs text-slate-500">Upload high-resolution exterior and interior photos</p>
              </div>

              {/* Upload Dropzone */}
              <div className="well !rounded-3xl border-2 border-dashed border-slate-300 hover:border-orange-500 p-8 text-center transition">
                <Camera className="w-10 h-10 text-orange-500 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800 mb-1">
                  Click to select photos or drag and drop
                </h3>
                <p className="text-xs text-slate-400 mb-4">PNG, JPG, or WEBP up to 10MB each</p>
                <label className="btn-3d btn-3d-orange inline-flex items-center gap-2 !px-5 !py-2.5 !text-xs !font-bold cursor-pointer">
                  <UploadCloud className="w-4 h-4" />
                  <span>{uploadingImage ? 'Uploading Photos...' : 'Choose Photos'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Preview Grid */}
              {formData.images.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 mb-3">
                    Uploaded Photos ({formData.images.length})
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {formData.images.map((url, i) => (
                      <div
                        key={i}
                        className="relative h-24 rounded-xl overflow-hidden slab !shadow-[0_3px_0_#cdd7e8] group"
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        {i === 0 && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-orange-500 text-white">
                            Hero
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-3d btn-3d-white !px-5 !py-2.5 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d !px-6 !py-3 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <span>Next: Pricing & Sale Mode</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SALE MODE & VALUATION */}
          {step === 4 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-black text-slate-900">Step 4: Pricing & Mode</h2>
                <p className="text-xs text-slate-500">Choose between live 14-day auction or direct listing</p>
              </div>

              {/* Mode Selection */}
              <div role="radiogroup" aria-label="Sale mode" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  role="radio"
                  aria-checked={formData.saleType === 'auction'}
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFormData((p) => ({ ...p, saleType: 'auction' })); } }}
                  onClick={() => setFormData((p) => ({ ...p, saleType: 'auction' }))}
                  className={`slab slab-hover p-4 cursor-pointer ${
                    formData.saleType === 'auction'
                      ? '!border-orange-500 !shadow-[0_5px_0_#2f8f6e,0_16px_30px_rgba(134,224,188,.25)]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <Gavel className="w-4 h-4 text-orange-500" />
                      <span>Live 14-Day Auction</span>
                    </span>
                    {formData.saleType === 'auction' && (
                      <CheckCircle2 className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Buyers place competitive bids. Highest offer above reserve wins. Highest market value.
                  </p>
                </div>

                <div
                  role="radio"
                  aria-checked={formData.saleType === 'direct'}
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFormData((p) => ({ ...p, saleType: 'direct' })); } }}
                  onClick={() => setFormData((p) => ({ ...p, saleType: 'direct' }))}
                  className={`slab slab-hover p-4 cursor-pointer ${
                    formData.saleType === 'direct'
                      ? '!border-orange-500 !shadow-[0_5px_0_#2f8f6e,0_16px_30px_rgba(134,224,188,.25)]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-orange-500" />
                      <span>Direct Classified Listing</span>
                    </span>
                    {formData.saleType === 'direct' && (
                      <CheckCircle2 className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Set a fixed asking price. Buyers contact you directly to purchase.
                  </p>
                </div>
              </div>

              {/* Price inputs */}
              <div className="well p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Demand / Asking Price (PKR) *
                  </label>
                  <input
                    type="number"
                    name="demandPrice"
                    value={formData.demandPrice}
                    onChange={handleChange}
                    placeholder="e.g. 5200000"
                    className="form-input !bg-white !py-3 !text-sm font-black tabular"
                    required
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    The public baseline asking price shown on the listing card.
                  </p>
                </div>

                {formData.saleType === 'auction' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Hidden Reserve Price (PKR)
                    </label>
                    <input
                      type="number"
                      name="reservePrice"
                      value={formData.reservePrice}
                      onChange={handleChange}
                      placeholder="e.g. 4900000"
                      className="form-input !bg-white !py-3 !text-sm font-black tabular"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Hidden from buyers. If bidding does not reach this amount, you are under no obligation to sell.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 shadow-[0_3px_0_#bae6fd] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-800 leading-relaxed">
                  Upon submission, your listing will be created as a draft and you will be directed to schedule your <strong>Autofy 200-Point Inspection</strong>. Once certified, it goes live to verified bidders!
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-3d btn-3d-white !px-5 !py-2.5 !text-xs !font-bold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d btn-3d-orange !px-8 !py-3.5 !font-black !text-sm disabled:opacity-70 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating Listing...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit & Book Inspection</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
