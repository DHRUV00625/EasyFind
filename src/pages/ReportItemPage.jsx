import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CATEGORIES, LOCATIONS } from '../constants';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { uploadImage } from '../lib/cloudinary';
import LocationPickerMap from '../components/LocationPickerMap';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export default function ReportItemPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [geoMessage, setGeoMessage] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Clean up object URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    setError('');

    if (!file) {
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image');
      event.target.value = '';
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image must be 5 MB or smaller');
      event.target.value = '';
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function handleUseCurrentLocation() {
    setGeoMessage('');

    if (!navigator.geolocation) {
      setGeoMessage('Location is not supported by your browser. Tap the map to place a pin');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setGeoMessage('Location pinned. Tap the map to adjust it');
      },
      () => {
        setGeoMessage('Location permission denied. Tap the map to place a pin');
      }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !date) {
      setError('Fill in all required fields');
      return;
    }

    if (!contactPhone.trim() && !contactEmail.trim()) {
      setError('Enter at least a phone number or an email');
      return;
    }

    if (type === 'found' && !photoFile) {
      setError('Photo is required when reporting a found item');
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = '';
      if (photoFile) {
        imageUrl = await uploadImage(photoFile);
      }

      await addDoc(collection(db, 'items'), {
        type,
        title: title.trim(),
        description: description.trim(),
        category,
        location,
        date,
        lat,
        lng,
        imageUrl,
        ownerUid: user.uid,
        ownerName: user.displayName || 'Student',
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        status: 'open',
        createdAt: serverTimestamp(),
      });

      navigate('/feed');
    } catch (err) {
      setError(err.message || 'Could not save item');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white glow-text sm:text-4xl">
          Report Item
        </h1>
        <p className="text-sm text-neutral-400">
          Share details about a lost or found item on campus
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glow-border space-y-6 rounded-xl bg-[#0b0b0b] p-6 sm:p-8"
      >
        {error && (
          <div className="glow-border rounded-lg bg-white/5 px-4 py-3 text-sm text-neutral-200">
            {error}
          </div>
        )}

        {/* Type: Lost or Found */}
        <div>
          <label className="block text-sm font-medium text-neutral-300">Type</label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium ${
                type === 'lost' ? 'btn-neon-solid' : 'btn-neon'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  type === 'lost' ? 'bg-black' : 'bg-white'
                }`}
                aria-hidden="true"
              />
              Lost
            </button>
            <button
              type="button"
              onClick={() => setType('found')}
              className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium ${
                type === 'found' ? 'btn-neon-solid' : 'btn-neon'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-neutral-500" aria-hidden="true" />
              Found
            </button>
          </div>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-neutral-300">
            Title *
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Black Casio Calculator"
            className="input-neon mt-2 w-full rounded-lg px-3 py-2.5 text-sm"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-neutral-300">
            Description *
          </label>
          <textarea
            id="description"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Color, brand, stickers, or identifying marks"
            className="input-neon mt-2 w-full rounded-lg px-3 py-2.5 text-sm"
          />
        </div>

        {/* Category & Location */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-neutral-300">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-neon mt-2 w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-neutral-300">
              Campus location
            </label>
            <select
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-neon mt-2 w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-neutral-300">
            Date *
          </label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-neon mt-2 w-full rounded-lg px-3 py-2.5 text-sm tabular-nums"
          />
        </div>

        {/* Contact Info (at least one required) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-neutral-300">
              Contact info *
            </span>
            <span className="text-xs text-neutral-500">
              Fill in either phone number or email
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactPhone" className="block text-xs text-neutral-400">
                Phone number
              </label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="9876543210"
                className="input-neon mt-1.5 w-full rounded-lg px-3 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="contactEmail" className="block text-xs text-neutral-400">
                Email
              </label>
              <input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="student@abes.ac.in"
                className="input-neon mt-1.5 w-full rounded-lg px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Photo */}
        <div>
          <label htmlFor="photo" className="block text-sm font-medium text-neutral-300">
            Photo {type === 'found' ? '(Required *)' : '(Optional)'}
          </label>
          <input
            id="photo"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="mt-2 block w-full text-sm text-neutral-400 file:mr-3 file:rounded-lg file:border file:border-white/20 file:bg-white/5 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-white/10"
          />
          <p className="mt-1.5 text-xs text-neutral-500">JPG, PNG, or WebP up to 5 MB</p>

          {photoPreview && (
            <img
              src={photoPreview}
              alt="Selected item preview"
              className="glow-border mt-3 max-h-48 rounded-lg object-cover"
            />
          )}
        </div>

        {/* Optional Map Coordinates */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-neutral-300">
              Pin on map (Optional)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="btn-neon rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Use my current location
              </button>
              {lat !== null && lng !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setLat(null);
                    setLng(null);
                    setGeoMessage('');
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
                >
                  Clear pin
                </button>
              )}
            </div>
          </div>

          {geoMessage && (
            <p className="text-xs text-neutral-400">{geoMessage}</p>
          )}

          <LocationPickerMap
            lat={lat}
            lng={lng}
            onSelect={(newLat, newLng) => {
              setLat(newLat);
              setLng(newLng);
            }}
          />

          <p className="text-xs tabular-nums text-neutral-500">
            {lat !== null && lng !== null
              ? `Pinned at ${lat.toFixed(5)}, ${lng.toFixed(5)} (tap map to move)`
              : 'Tap anywhere on the map to place a pin'}
          </p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="btn-neon-solid w-full rounded-lg px-4 py-3 text-sm font-semibold"
        >
          {submitting ? 'Saving...' : 'Submit Report'}
        </button>
      </form>
    </section>
  );
}
