import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  Star,
  MapPin,
  Check,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Building2,
  Users,
  Loader2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';

function matchesService(item, bookingService) {
  if (!bookingService) return false;
  const bService = bookingService.toLowerCase();
  const primary = (item.service || '').toLowerCase();
  const prof = (item.profession || '').toLowerCase();
  const extraServices = Array.isArray(item.services)
    ? item.services.map((s) => s.toLowerCase())
    : [];

  return (
    (primary && (primary.includes(bService) || bService.includes(primary))) ||
    (prof && prof.includes(bService)) ||
    extraServices.some((s) => s && (s.includes(bService) || bService.includes(s)))
  );
}

export default function AssignProviderModal({ booking, onClose, onAssign }) {
  const initialType = booking?.assigneeType === 'company' ? 'company' : 'provider';

  const [assigneeType, setAssigneeType] = useState(initialType); // 'provider' | 'company'
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all'); // 'recommended' | 'all'
  const [selectedId, setSelectedId] = useState(null);

  const [providers, setProviders] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isCompany = assigneeType === 'company';
  const isLocked = Boolean(booking?.isAssigned || booking?.provider);
  const bookingKind = String(booking?.bookingKind || 'NORMAL').toUpperCase();
  const bookingId = booking?.bookingId || booking?.id;

  const loadApprovedLists = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [provRes, compRes] = await Promise.allSettled([
        api.getApprovedProviders(),
        api.getApprovedCompanies(),
      ]);

      const nextProviders = provRes.status === 'fulfilled' ? provRes.value : [];
      const nextCompanies = compRes.status === 'fulfilled' ? compRes.value : [];

      setProviders(nextProviders);
      setCompanies(nextCompanies);

      if (provRes.status === 'rejected' && compRes.status === 'rejected') {
        setFetchError(
          provRes.reason?.message ||
            compRes.reason?.message ||
            'Failed to load approved companies and providers.'
        );
      }
    } catch (err) {
      setFetchError(err.message || 'Failed to load approved assignees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApprovedLists();
  }, [loadApprovedLists]);

  const sourceList = isCompany ? companies : providers;

  // Matching items for this booking's service category
  const matchingItems = useMemo(() => {
    if (!booking?.service) return [];
    return sourceList.filter((item) => matchesService(item, booking.service));
  }, [sourceList, booking?.service]);

  // Switch default tab to 'recommended' when matches exist, otherwise 'all'
  useEffect(() => {
    if (!loading && matchingItems.length > 0 && tab === 'all' && !search) {
      // Keep user's explicit choice unless list just loaded
    }
  }, [loading, matchingItems.length, tab, search]);

  // Default selection when toggle or list changes
  useEffect(() => {
    if (!booking) return;

    if (booking.providerId && booking.assigneeType === assigneeType) {
      const found = sourceList.find((item) => item.id === booking.providerId);
      if (found) {
        setSelectedId(found.id);
        return;
      }
    }

    if (matchingItems.length > 0) {
      setSelectedId(matchingItems[0].id);
    } else if (sourceList.length > 0) {
      setSelectedId(sourceList[0].id);
    } else {
      setSelectedId(null);
    }
  }, [assigneeType, booking?.id, booking?.providerId, booking?.assigneeType, sourceList, matchingItems]);

  // Filtered list based on active toggle, tab, and search query
  const filteredItems = useMemo(() => {
    return sourceList.filter((item) => {
      if (tab === 'recommended' && booking?.service) {
        if (!matchesService(item, booking.service)) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          (item.profession && item.profession.toLowerCase().includes(q)) ||
          (item.contactPerson && item.contactPerson.toLowerCase().includes(q)) ||
          (item.service && item.service.toLowerCase().includes(q)) ||
          (Array.isArray(item.services) &&
            item.services.some((s) => s.toLowerCase().includes(q))) ||
          (item.location && item.location.toLowerCase().includes(q)) ||
          (item.phone && item.phone.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [sourceList, tab, search, booking?.service]);

  if (!booking) return null;

  const handleToggleType = (nextType) => {
    if (nextType === assigneeType) return;
    setAssigneeType(nextType);
    setSearch('');
    setActionError('');
    setTab('all');
  };

  const handleConfirmAssign = async (itemToAssign) => {
    const target = itemToAssign || sourceList.find((item) => item.id === selectedId);
    if (!target || submitting) return;

    setSubmitting(true);
    setActionError('');
    setSuccessMsg('');

    try {
      await api.assignBooking({
        bookingKind,
        bookingId,
        providerId: target.id,
      });

      const label = isCompany ? 'company' : 'service provider';
      setSuccessMsg(`Assigned ${label} "${target.name}" to booking ${booking.displayId || bookingId}`);

      if (onAssign) {
        onAssign(booking.id, target.name, assigneeType, target.id);
      }

      setTimeout(() => {
        onClose();
      }, 650);
    } catch (err) {
      if (err.status === 409) {
        setActionError(
          'This booking is already assigned and locked (409 Conflict). It can only be re-assigned if the current assignee rejects it.'
        );
      } else {
        setActionError(err.message || 'Failed to assign booking. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedItem = sourceList.find((item) => item.id === selectedId);
  const currentIsCompany = booking.assigneeType === 'company';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ---------------- 1. CLEAN ENTERPRISE HEADER ---------------- */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isCompany ? 'Assign Approved Company' : 'Assign Approved Provider'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose whether to assign this booking to a service provider or a company
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* ---------------- 2. BOOKING CONTEXT STRIP ---------------- */}
        <div className="bg-slate-50/90 border-b border-slate-100 px-6 py-3 flex items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 flex-wrap text-slate-600">
            <span className="font-bold text-slate-900 bg-white border border-slate-200/80 px-2 py-0.5 rounded-md">
              {booking.displayId || booking.id}
            </span>
            <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
              {bookingKind}
            </span>
            <span>•</span>
            <span className="font-semibold text-slate-800">{booking.service}</span>
            <span>•</span>
            <span>
              Customer: <b className="text-slate-700">{booking.customer}</b>
            </span>
          </div>

          <div className="shrink-0">
            {isLocked ? (
              <span
                className={`inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full text-[11px] border ${
                  currentIsCompany
                    ? 'text-indigo-700 bg-indigo-50 border-indigo-200/70'
                    : 'text-emerald-700 bg-emerald-50 border-emerald-200/60'
                }`}
              >
                <Lock size={10} />
                <span className="max-w-[120px] truncate">{booking.provider || 'Assigned'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Unassigned
              </span>
            )}
          </div>
        </div>

        {/* Locked notice banner */}
        {isLocked && (
          <div className="mx-6 mt-3 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800 shrink-0">
            <Lock size={14} className="shrink-0 mt-0.5 text-amber-600" />
            <span>
              This booking is already assigned and <b>locked</b>. Re-assigning returns{' '}
              <code className="font-mono font-semibold">409 Conflict</code> unless the current{' '}
              {currentIsCompany ? 'company' : 'provider'} rejects it.
            </span>
          </div>
        )}

        {/* ---------------- 3. CONTROLS: TOGGLE, SEARCH & TABS ---------------- */}
        <div className="px-6 pt-4 pb-2 space-y-3 shrink-0 bg-white">
          {/* Segmented Toggle: Service Provider vs Company */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-semibold text-slate-600">Assign To</span>
            <div
              role="radiogroup"
              aria-label="Assignment type"
              className="inline-grid grid-cols-2 rounded-xl bg-slate-100 p-1 border border-slate-200/80 w-full sm:w-auto sm:min-w-[300px]"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!isCompany}
                onClick={() => handleToggleType('provider')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  !isCompany
                    ? 'bg-brand-grad text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck size={14} />
                <span>Service Provider</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isCompany}
                onClick={() => handleToggleType('company')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isCompany
                    ? 'bg-brand-grad text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 size={14} />
                <span>Company</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full h-9 rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#9c0409] focus:ring-1 focus:ring-[#9c0409] outline-none transition"
              placeholder={
                isCompany
                  ? `Search approved companies by name, contact, city...`
                  : `Search approved providers by name, city, phone...`
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Underline Style Segmented Tabs */}
          <div className="flex border-b border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`pb-2.5 px-3 font-semibold transition-all border-b-2 -mb-px flex items-center gap-1.5 ${
                tab === 'all'
                  ? 'border-[#9c0409] text-[#9c0409]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{isCompany ? 'All Approved Companies' : 'Online Approved Providers'}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  tab === 'all' ? 'bg-brand-50 text-[#9c0409]' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {sourceList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('recommended')}
              className={`pb-2.5 px-3 font-semibold transition-all border-b-2 -mb-px flex items-center gap-1.5 ${
                tab === 'recommended'
                  ? 'border-[#9c0409] text-[#9c0409]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{isCompany ? 'Matching Companies' : 'Matching Providers'}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  tab === 'recommended'
                    ? 'bg-brand-50 text-[#9c0409]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {matchingItems.length}
              </span>
            </button>
          </div>
        </div>

        {/* ---------------- 4. LIST (SCROLLABLE) ---------------- */}
        <div className="px-6 py-2 overflow-y-auto space-y-2 flex-1 min-h-0">
          {successMsg && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 mb-2">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {actionError && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700 mb-2">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Loader2 size={22} className="animate-spin text-brand" />
              <p className="mt-2 text-xs font-medium">Loading approved {isCompany ? 'companies' : 'providers'}...</p>
            </div>
          ) : fetchError ? (
            <div className="rounded-xl border border-dashed border-red-200 p-8 text-center bg-red-50/40">
              <AlertCircle size={24} className="mx-auto text-red-400" />
              <p className="mt-2 text-xs font-semibold text-red-700">{fetchError}</p>
              <button
                type="button"
                onClick={loadApprovedLists}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 transition"
              >
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center bg-slate-50/50">
              <AlertCircle size={24} className="mx-auto text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-700">
                {isCompany ? 'No approved companies found' : 'No online approved providers found'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Try a different search or switch to &quot;{isCompany ? 'All Approved Companies' : 'All Approved Providers'}&quot;.
              </p>
              {tab === 'recommended' && (
                <button
                  type="button"
                  onClick={() => setTab('all')}
                  className="mt-2.5 text-xs font-semibold text-[#9c0409] hover:underline"
                >
                  View {isCompany ? 'All Approved Companies' : 'All Approved Providers'} →
                </button>
              )}
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = selectedId === item.id;
              const initials = item.name
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              return (
                <div
                  key={item.recordId || item.id || idx}
                  onClick={() => setSelectedId(item.id)}
                  className={`group flex items-center justify-between gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#9c0409] bg-brand-50/20 ring-1 ring-[#9c0409]/25 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  {/* Left: Radio + Avatar + Details */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center transition ${
                        isSelected
                          ? 'border-[#9c0409] bg-brand-grad'
                          : 'border-slate-300 group-hover:border-slate-400 bg-white'
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </div>

                    {isCompany ? (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold bg-indigo-50 border-indigo-200 text-indigo-700">
                        <Building2 size={16} />
                      </span>
                    ) : item.profilePhoto ? (
                      <img
                        src={item.profilePhoto}
                        alt={item.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200 bg-slate-100"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold bg-slate-100 border-slate-200 text-slate-700">
                        {initials}
                      </span>
                    )}

                    <div className="min-w-0 leading-tight">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-[#9c0409] transition-colors flex items-center gap-1.5">
                          <span className="truncate">{item.name}</span>
                          {!isCompany && item.isOnline && (
                            <span
                              title="Online"
                              className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-100"
                            />
                          )}
                        </p>
                        {isCompany ? (
                          <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
                            <Users size={10} /> {item.teamSize > 0 ? `${item.teamSize} Staff` : 'Approved'}
                          </span>
                        ) : (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {item.profession}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        {item.rating > 0 && (
                          <>
                            <span className="flex items-center gap-1 font-semibold text-amber-600">
                              <Star size={11} className="fill-amber-400 text-amber-400" /> {item.rating}
                              <span className="font-normal text-slate-400">({item.reviews})</span>
                            </span>
                            <span>•</span>
                          </>
                        )}
                        <span className="flex items-center gap-0.5 text-slate-600">
                          <MapPin size={11} className="text-slate-400" />{' '}
                          {String(item.location || '—').split(',')[0]}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-slate-500 text-[11px] truncate max-w-[160px]">
                          {isCompany ? item.contactPerson || item.phone : item.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick action */}
                  <div className="shrink-0 pl-1">
                    {isSelected ? (
                      <button
                        type="button"
                        disabled={submitting || isLocked}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmAssign(item);
                        }}
                        className="rounded-lg bg-brand-grad hover:bg-brand-dark text-white px-3 py-1.5 text-xs font-semibold transition shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submitting ? 'Assigning...' : 'Assign'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 group-hover:text-slate-600 font-medium px-2 py-1">
                        Select
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ---------------- 5. CLEAN FOOTER ---------------- */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            {isLocked ? (
              <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                <Lock size={12} /> Locked once assigned
              </span>
            ) : (
              <span>
                {filteredItems.length} {isCompany ? 'approved companies' : 'online approved providers'} available
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => handleConfirmAssign()}
              disabled={!selectedItem || submitting || isLocked}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-brand-grad hover:bg-brand-dark text-white shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {submitting && <Loader2 size={13} className="animate-spin" />}
              <span>
                {submitting ? 'Assigning...' : `Assign ${isCompany ? 'Company' : 'Provider'}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
