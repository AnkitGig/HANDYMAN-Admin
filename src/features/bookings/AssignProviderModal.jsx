import { useState, useMemo, useEffect } from 'react';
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
} from 'lucide-react';
import {
  providers as allProviders,
  companies as allCompanies,
  assignBookingProvider,
} from '../../services/api';

function matchesService(item, bookingService) {
  if (!bookingService) return false;
  const bService = bookingService.toLowerCase();
  const primary = (item.service || '').toLowerCase();
  const prof = (item.profession || '').toLowerCase();
  const extraServices = Array.isArray(item.services)
    ? item.services.map((s) => s.toLowerCase())
    : [];

  return (
    primary.includes(bService) ||
    bService.includes(primary) ||
    prof.includes(bService) ||
    extraServices.some((s) => s.includes(bService) || bService.includes(s))
  );
}

export default function AssignProviderModal({ booking, onClose, onAssign }) {
  const initialType = booking?.assigneeType === 'company' ? 'company' : 'provider';

  const [assigneeType, setAssigneeType] = useState(initialType); // 'provider' | 'company'
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('recommended'); // 'recommended' | 'all'
  const [selectedId, setSelectedId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const isCompany = assigneeType === 'company';
  const sourceList = isCompany ? allCompanies : allProviders;

  // Matching items for this booking's service category
  const matchingItems = useMemo(() => {
    if (!booking?.service) return [];
    return sourceList.filter((item) => matchesService(item, booking.service));
  }, [sourceList, booking?.service]);

  // Reset / default selection when toggle or booking changes
  useEffect(() => {
    if (!booking) return;

    if (booking.provider && booking.assigneeType === assigneeType) {
      const found = sourceList.find((item) => item.name === booking.provider);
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
  }, [assigneeType, booking?.id, booking?.provider, booking?.assigneeType, sourceList, matchingItems]);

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
          item.location.toLowerCase().includes(q) ||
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
    setTab('recommended');
  };

  const handleConfirmAssign = (itemToAssign) => {
    const target = itemToAssign || sourceList.find((item) => item.id === selectedId);
    if (!target) return;

    assignBookingProvider(booking.id, target.name, assigneeType);
    if (onAssign) {
      onAssign(booking.id, target.name, assigneeType);
    }

    const label = isCompany ? 'company' : 'service provider';
    setSuccessMsg(`Assigned ${label} "${target.name}" to booking ${booking.id}`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleUnassign = () => {
    assignBookingProvider(booking.id, '', '');
    if (onAssign) {
      onAssign(booking.id, '', '');
    }
    setSuccessMsg(`Unassigned from booking ${booking.id}`);
    setTimeout(() => {
      onClose();
    }, 600);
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
              {isCompany ? 'Assign Company' : 'Assign Service Provider'}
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
              {booking.id}
            </span>
            <span>•</span>
            <span className="font-semibold text-slate-800">{booking.service}</span>
            <span>•</span>
            <span>
              Customer: <b className="text-slate-700">{booking.customer}</b>
            </span>
          </div>

          <div className="shrink-0">
            {booking.provider ? (
              <span
                className={`inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full text-[11px] border ${
                  currentIsCompany
                    ? 'text-indigo-700 bg-indigo-50 border-indigo-200/70'
                    : 'text-emerald-700 bg-emerald-50 border-emerald-200/60'
                }`}
              >
                {currentIsCompany ? <Building2 size={11} /> : <Check size={12} />}
                <span className="max-w-[140px] truncate">{booking.provider}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Unassigned
              </span>
            )}
          </div>
        </div>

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
                  ? `Search ${booking.service || ''} companies by name, contact, city...`
                  : `Search ${booking.service || ''} service providers by name, city, phone...`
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

            <button
              type="button"
              onClick={() => setTab('all')}
              className={`pb-2.5 px-3 font-semibold transition-all border-b-2 -mb-px flex items-center gap-1.5 ${
                tab === 'all'
                  ? 'border-[#9c0409] text-[#9c0409]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{isCompany ? 'All Companies' : 'All Providers'}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  tab === 'all' ? 'bg-brand-50 text-[#9c0409]' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {sourceList.length}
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

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center bg-slate-50/50">
              <AlertCircle size={24} className="mx-auto text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-700">
                {isCompany ? 'No companies found' : 'No service providers found'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Try a different search or switch to &quot;{isCompany ? 'All Companies' : 'All Providers'}&quot;.
              </p>
              {tab === 'recommended' && (
                <button
                  type="button"
                  onClick={() => setTab('all')}
                  className="mt-2.5 text-xs font-semibold text-[#9c0409] hover:underline"
                >
                  View {isCompany ? 'All Companies' : 'All Providers'} →
                </button>
              )}
            </div>
          ) : (
            filteredItems.map((item) => {
              const isSelected = selectedId === item.id;
              const initials = item.name
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              return (
                <div
                  key={item.id}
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

                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        isCompany
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      {isCompany ? <Building2 size={16} /> : initials}
                    </span>

                    <div className="min-w-0 leading-tight">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-[#9c0409] transition-colors">
                          {item.name}
                        </p>
                        {isCompany ? (
                          <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
                            <Users size={10} /> {item.teamSize} Staff
                          </span>
                        ) : (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {item.profession}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1 font-semibold text-amber-600">
                          <Star size={11} className="fill-amber-400 text-amber-400" /> {item.rating}
                          <span className="font-normal text-slate-400">({item.reviews})</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 text-slate-600">
                          <MapPin size={11} className="text-slate-400" />{' '}
                          {item.location.split(',')[0]}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-slate-500 text-[11px]">
                          {isCompany ? item.contactPerson : item.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick action */}
                  <div className="shrink-0 pl-1">
                    {isSelected ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmAssign(item);
                        }}
                        className="rounded-lg bg-brand-grad hover:bg-brand-dark text-white px-3 py-1.5 text-xs font-semibold transition shadow-2xs"
                      >
                        Assign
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
          <div>
            {booking.provider ? (
              <button
                type="button"
                onClick={handleUnassign}
                className="text-xs font-medium text-slate-500 hover:text-red-600 transition"
              >
                Unassign Current {currentIsCompany ? 'Company' : 'Provider'}
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                {filteredItems.length} {isCompany ? 'companies' : 'service providers'} available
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
              disabled={!selectedItem}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-brand-grad hover:bg-brand-dark text-white shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Assign {isCompany ? 'Company' : 'Provider'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
