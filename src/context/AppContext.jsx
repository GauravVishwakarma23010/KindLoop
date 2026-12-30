import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_CATEGORIES,
  INITIAL_DISPUTES,
  INITIAL_DONATIONS,
  INITIAL_LOCATIONS,
  INITIAL_NGOS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import { generateOtp, generateTrackingCode } from '../utils/format';

const AppContext = createContext(null);
const STORE_KEY = 'kindloop-state-v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.ngos) && Array.isArray(parsed.donations)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    categories: INITIAL_CATEGORIES,
    ngos: INITIAL_NGOS,
    donations: INITIAL_DONATIONS,
    locations: INITIAL_LOCATIONS,
    disputes: INITIAL_DISPUTES,
    notifications: INITIAL_NOTIFICATIONS,
    currentUser: DEMO_USERS.DONOR,
    activeNgoId: 'org_ngo_01',
    trackingSeq: 486,
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [route, setRoute] = useState('home'); // home | ngos | donate | track | donor | ngo | ngo-onboarding | admin
  const [preselectedNgoId, setPreselectedNgoId] = useState('');
  const [trackCodeQuery, setTrackCodeQuery] = useState('DRP-2026-00482');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((nextRoute, options = {}) => {
    if (options.ngoId) setPreselectedNgoId(options.ngoId);
    if (options.clearNgo) setPreselectedNgoId('');
    if (options.trackCode) setTrackCodeQuery(options.trackCode);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const switchRole = useCallback(
    (role, options = {}) => {
      const user = DEMO_USERS[role] || DEMO_USERS.DONOR;
      setState((prev) => ({
        ...prev,
        currentUser: user,
        activeNgoId: options.ngoId || prev.activeNgoId || 'org_ngo_01',
      }));
      showToast(`Signed in as ${user.name} (${role})`, 'info');
      setAuthModalOpen(false);
      if (options.redirect) {
        if (role === 'DONOR') navigate('donor');
        else if (role === 'NGO') navigate('ngo');
        else if (role === 'ADMIN') navigate('admin');
      }
    },
    [navigate, showToast]
  );

  const registerDonor = useCallback(
    ({ name, email, phone, city }) => {
      const user = {
        id: `usr_${Date.now()}`,
        name,
        email,
        phone,
        city,
        role: 'DONOR',
      };
      setState((prev) => ({ ...prev, currentUser: user }));
      setAuthModalOpen(false);
      showToast(`Welcome to KindLoop, ${name}!`);
      navigate('donor');
    },
    [navigate, showToast]
  );

  const setActiveNgoId = useCallback((ngoId) => {
    setState((prev) => ({ ...prev, activeNgoId: ngoId }));
  }, []);

  const addNotification = (prev, role, title, body) => [
    {
      id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      role,
      title,
      body,
      at: new Date().toISOString(),
      read: false,
    },
    ...prev.notifications,
  ];

  const markNotificationsRead = useCallback((role) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
  }, []);

  // Locations CRUD
  const addLocation = useCallback(
    (loc) => {
      setState((prev) => {
        const newLoc = { ...loc, id: `loc_${Date.now()}` };
        const updated = loc.isDefault
          ? prev.locations.map((l) => ({ ...l, isDefault: false }))
          : prev.locations;
        return { ...prev, locations: [newLoc, ...updated] };
      });
      showToast('Pickup address saved.');
    },
    [showToast]
  );

  const deleteLocation = useCallback(
    (locId) => {
      setState((prev) => ({
        ...prev,
        locations: prev.locations.filter((l) => l.id !== locId),
      }));
      showToast('Address removed.', 'info');
    },
    [showToast]
  );

  const setDefaultLocation = useCallback((locId) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((l) => ({ ...l, isDefault: l.id === locId })),
    }));
  }, []);

  // Create Donation
  const createDonation = useCallback(
    ({ organizationId, items, pickupAddress, scheduledDate, scheduledSlot, notes }) => {
      let createdCode = '';
      setState((prev) => {
        const seq = prev.trackingSeq + 1;
        const trackingCode = generateTrackingCode(seq - 1);
        createdCode = trackingCode;
        const otp = generateOtp();
        const now = new Date().toISOString();
        const totalQty = items.reduce((a, i) => a + Number(i.quantity || 0), 0);
        const targetNgo = prev.ngos.find((n) => n.id === organizationId);

        const donation = {
          id: `don_${Date.now()}`,
          trackingCode,
          donorId: prev.currentUser.id,
          donorName: prev.currentUser.name,
          donorPhone: prev.currentUser.phone || '+91-98455-22011',
          organizationId,
          pickupAddress,
          items: items.map((item, idx) => ({ ...item, id: `itm_${Date.now()}_${idx}` })),
          scheduledDate,
          scheduledSlot,
          notes,
          status: 'REQUESTED',
          handoverOtp: otp,
          assignedStaffName: '',
          assignedStaffPhone: '',
          createdAt: now,
          updatedAt: now,
          timeline: [
            {
              status: 'REQUESTED',
              at: now,
              actor: `${prev.currentUser.name} (Donor)`,
              note: `Donation scheduled with ${totalQty} item(s) for ${targetNgo ? targetNgo.name : 'matched NGO'}.`,
            },
          ],
          rating: null,
          feedbackComment: '',
          distributionNote: '',
        };

        return {
          ...prev,
          trackingSeq: seq,
          donations: [donation, ...prev.donations],
          notifications: addNotification(
            prev,
            'NGO',
            `New Donation Request ${trackingCode}`,
            `${totalQty} items in ${pickupAddress.city} (${pickupAddress.pincode}) requested for ${scheduledDate}, ${scheduledSlot}.`
          ),
        };
      });
      showToast(`Donation ${createdCode} scheduled successfully!`);
      return createdCode;
    },
    [showToast]
  );

  // Update Donation Status
  const updateDonationStatus = useCallback(
    (donationId, newStatus, { actor, note, staffName, staffPhone, distributionNote, newDate, newSlot } = {}) => {
      setState((prev) => {
        const now = new Date().toISOString();
        let targetCode = '';
        const nextDonations = prev.donations.map((d) => {
          if (d.id !== donationId) return d;
          targetCode = d.trackingCode;
          const next = {
            ...d,
            status: newStatus,
            updatedAt: now,
            assignedStaffName: staffName ?? d.assignedStaffName,
            assignedStaffPhone: staffPhone ?? d.assignedStaffPhone,
            distributionNote: distributionNote ?? d.distributionNote,
            scheduledDate: newDate ?? d.scheduledDate,
            scheduledSlot: newSlot ?? d.scheduledSlot,
            timeline: [
              ...d.timeline,
              {
                status: newStatus,
                at: now,
                actor: actor || prev.currentUser.name,
                note: note || `Status updated to ${newStatus.replace(/_/g, ' ')}.`,
              },
            ],
          };
          return next;
        });

        let nextNgos = prev.ngos;
        if (newStatus === 'DISTRIBUTED') {
          const target = prev.donations.find((d) => d.id === donationId);
          if (target) {
            nextNgos = prev.ngos.map((n) =>
              n.id === target.organizationId
                ? { ...n, totalCompleted: n.totalCompleted + 1 }
                : n
            );
          }
        }

        const roleTarget = ['CANCELLED', 'REQUESTED'].includes(newStatus) ? 'NGO' : 'DONOR';
        return {
          ...prev,
          donations: nextDonations,
          ngos: nextNgos,
          notifications: addNotification(
            prev,
            roleTarget,
            `Update on ${targetCode}`,
            note || `Donation moved to ${newStatus.replace(/_/g, ' ')}.`
          ),
        };
      });
      showToast(`Status updated to ${newStatus.replace(/_/g, ' ')}.`);
    },
    [showToast]
  );

  const submitFeedback = useCallback(
    (donationId, rating, comment) => {
      setState((prev) => ({
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === donationId ? { ...d, rating, feedbackComment: comment } : d
        ),
      }));
      showToast('Thank you for rating your pickup experience!');
    },
    [showToast]
  );

  // Disputes
  const raiseDispute = useCallback(
    ({ donationId, category, description }) => {
      setState((prev) => {
        const don = prev.donations.find((d) => d.id === donationId);
        if (!don) return prev;
        const now = new Date().toISOString();
        const dispute = {
          id: `dsp_${Date.now()}`,
          donationId,
          trackingCode: don.trackingCode,
          raisedBy: `${prev.currentUser.name} (${prev.currentUser.role})`,
          category,
          status: 'OPEN',
          description,
          resolutionNote: '',
          createdAt: now,
        };
        return {
          ...prev,
          disputes: [dispute, ...prev.disputes],
          donations: prev.donations.map((d) =>
            d.id === donationId
              ? {
                  ...d,
                  status: 'DISPUTED',
                  updatedAt: now,
                  timeline: [
                    ...d.timeline,
                    {
                      status: 'DISPUTED',
                      at: now,
                      actor: prev.currentUser.name,
                      note: `Dispute raised: ${category} — ${description}`,
                    },
                  ],
                }
              : d
          ),
          notifications: addNotification(
            prev,
            'ADMIN',
            `New Dispute: ${don.trackingCode}`,
            `${category} reported by ${prev.currentUser.name}.`
          ),
        };
      });
      showToast('Dispute submitted to Admin team for review.', 'warning');
    },
    [showToast]
  );

  const resolveDispute = useCallback(
    (disputeId, status, resolutionNote, restoreDonationStatus) => {
      setState((prev) => {
        const target = prev.disputes.find((x) => x.id === disputeId);
        const now = new Date().toISOString();
        let nextDonations = prev.donations;
        if (target && restoreDonationStatus && status === 'RESOLVED') {
          nextDonations = prev.donations.map((d) =>
            d.id === target.donationId
              ? {
                  ...d,
                  status: restoreDonationStatus,
                  updatedAt: now,
                  timeline: [
                    ...d.timeline,
                    {
                      status: restoreDonationStatus,
                      at: now,
                      actor: 'KindLoop Admin',
                      note: `Dispute resolved: ${resolutionNote}`,
                    },
                  ],
                }
              : d
          );
        }
        return {
          ...prev,
          disputes: prev.disputes.map((x) =>
            x.id === disputeId ? { ...x, status, resolutionNote } : x
          ),
          donations: nextDonations,
        };
      });
      showToast(`Dispute marked as ${status}.`);
    },
    [showToast]
  );

  // NGO Onboarding & Admin Verification
  const submitNgoOnboarding = useCallback(
    (payload) => {
      const id = `org_ngo_${Date.now()}`;
      setState((prev) => {
        const newOrg = {
          ...payload,
          id,
          verificationStatus: 'PENDING_VERIFICATION',
          verifiedAt: null,
          acceptingRequests: false,
          avgResponseHours: 0,
          rating: 0,
          totalCompleted: 0,
          accentColor: '#1b6b53',
        };
        return {
          ...prev,
          ngos: [newOrg, ...prev.ngos],
          activeNgoId: id,
          notifications: addNotification(
            prev,
            'ADMIN',
            `New NGO Application: ${payload.name}`,
            `${payload.type} in ${payload.city} uploaded ${payload.documents.length} verification doc(s).`
          ),
        };
      });
      showToast('Application submitted! Admin will review your documents shortly.');
      return id;
    },
    [showToast]
  );

  const verifyNgo = useCallback(
    (ngoId, decision, remarks) => {
      setState((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) => {
          if (n.id !== ngoId) return n;
          return {
            ...n,
            verificationStatus: decision,
            verifiedAt: decision === 'VERIFIED' ? new Date().toISOString().slice(0, 10) : n.verifiedAt,
            acceptingRequests: decision === 'VERIFIED',
            reviewRemarks: remarks || '',
            documents: n.documents.map((doc) => ({
              ...doc,
              status: decision === 'VERIFIED' ? 'APPROVED' : decision === 'REJECTED' ? 'REJECTED' : 'PENDING',
            })),
          };
        }),
        notifications: addNotification(
          prev,
          'NGO',
          `Verification Status: ${decision.replace(/_/g, ' ')}`,
          remarks || `Your organization status has been updated by Admin.`
        ),
      }));
      showToast(
        decision === 'VERIFIED'
          ? 'NGO approved and now live in the donor directory!'
          : `NGO updated to ${decision.replace(/_/g, ' ')}.`
      );
    },
    [showToast]
  );

  const updateNgoPreferences = useCallback(
    (ngoId, patch) => {
      setState((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) => (n.id === ngoId ? { ...n, ...patch } : n)),
      }));
      showToast('Organization preferences saved.');
    },
    [showToast]
  );

  // Categories CRUD
  const upsertCategory = useCallback(
    (cat) => {
      setState((prev) => {
        const exists = prev.categories.some((c) => c.id === cat.id);
        if (exists) {
          return {
            ...prev,
            categories: prev.categories.map((c) => (c.id === cat.id ? { ...c, ...cat } : c)),
          };
        }
        return {
          ...prev,
          categories: [
            ...prev.categories,
            {
              ...cat,
              id: `cat_${Date.now()}`,
              slug: cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              isActive: true,
            },
          ],
        };
      });
      showToast('Category taxonomy updated.');
    },
    [showToast]
  );

  const toggleCategoryActive = useCallback((catId) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, isActive: !c.isActive } : c
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORE_KEY);
    setState({
      categories: INITIAL_CATEGORIES,
      ngos: INITIAL_NGOS,
      donations: INITIAL_DONATIONS,
      locations: INITIAL_LOCATIONS,
      disputes: INITIAL_DISPUTES,
      notifications: INITIAL_NOTIFICATIONS,
      currentUser: DEMO_USERS.DONOR,
      activeNgoId: 'org_ngo_01',
      trackingSeq: 486,
    });
    showToast('Demo data restored to defaults.', 'info');
  }, [showToast]);

  const value = {
    ...state,
    route,
    navigate,
    preselectedNgoId,
    setPreselectedNgoId,
    trackCodeQuery,
    setTrackCodeQuery,
    authModalOpen,
    setAuthModalOpen,
    toasts,
    showToast,
    dismissToast,
    switchRole,
    registerDonor,
    setActiveNgoId,
    markNotificationsRead,
    addLocation,
    deleteLocation,
    setDefaultLocation,
    createDonation,
    updateDonationStatus,
    submitFeedback,
    raiseDispute,
    resolveDispute,
    submitNgoOnboarding,
    verifyNgo,
    updateNgoPreferences,
    upsertCategory,
    toggleCategoryActive,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
