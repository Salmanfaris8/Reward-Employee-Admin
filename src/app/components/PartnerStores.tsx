import { useEffect, useState } from "react";
import { GlassCard } from "./GlassCard";
import {
  CheckCircle,
  XCircle,
  Eye,
  X,
  MapPin,
  Phone,
  Calendar,
  User,
  Map,
  List,
  Loader,
  Store,
  Clock3,
  ShieldCheck,
  Tag,
  UserCheck,
} from "lucide-react";
import { LocationGroupedView } from "./LocationGroupedView";
import axios from "axios";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_URL;
const IMG = import.meta.env.VITE_API_URL_IMG;

const getToken = () => localStorage.getItem("employee_token");

export function PartnerStores() {
  // STATUS FILTER
  const [statusFilter, setStatusFilter] = useState("All");

  // LOCATION FILTERS
  const [stateFilter, setStateFilter] = useState("All States");
  const [districtFilter, setDistrictFilter] = useState("All Districts");
  const [areaFilter, setAreaFilter] = useState("All Areas");

  // SEARCH FILTERS
  const [storeNameFilter, setStoreNameFilter] = useState("");
  const [mobileFilter, setMobileFilter] = useState("");

  // NEW FILTERS
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [addedByFilter, setAddedByFilter] = useState("All");

  // MODAL
  const [selectedStore, setSelectedStore] = useState(null);

  // VIEW MODE
  const [viewMode, setViewMode] = useState("table");

  // DATA
  const [stores, setStores] = useState([]);
  const [employeeAccess, setEmployeeAccess] = useState(null);
  const [states, setStates] = useState(["All States"]);
  const [districts, setDistricts] = useState(["All Districts"]);
  const [cities, setCities] = useState(["All Areas"]);

  // FETCHED FILTER OPTIONS (from dedicated API endpoints, like doc2)
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);

  // LOADING
  const [loadingStores, setLoadingStores] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // =========================
  // COMPUTED: should we hide state/district filters?
  // =========================
  const hasEmployeeState = !!employeeAccess?.state;
  const hasEmployeeDistricts = employeeAccess?.districts?.length > 0;

  // =========================
  // HELPER: GET STATE NAME (handles object or string)
  // =========================
  const getStateName = (state) => {
    return typeof state === "object" && state !== null ? state.name : state;
  };

  // =========================
  // HELPER: GET DISTRICT NAME (handles object or string)
  // =========================
  const getDistrictName = (district) => {
    return typeof district === "object" && district !== null
      ? district.name
      : district;
  };

  // =========================
  // HELPER: GET CITY NAME (handles object or string)
  // =========================
  const getCityName = (city) => {
    return typeof city === "object" && city !== null ? city.name : city;
  };

  // =========================
  // HELPER: GET CATEGORY NAME (handles object, number, or string)
  // =========================
  const getCategoryName = (category) => {
    if (typeof category === "object" && category !== null) return category.name;
    return String(category ?? "");
  };

  // =========================
  // HELPER: GET CATEGORY ID (handles object, number, or string)
  // =========================
  const getCategoryId = (category) => {
    if (typeof category === "object" && category !== null) return category.id;
    return category;
  };

  // =========================
  // FETCH STORES
  // =========================
  const fetchStores = async () => {
    try {
      setLoadingStores(true);
      const res = await axios.get(`${API}/access/approval-employee/stores`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setStores(res.data.stores || []);
      setEmployeeAccess(res.data.employee_access || null);
    } catch (err) {
      console.error("Failed to fetch stores:", err);
      toast.error("Failed to fetch stores");
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  };

  // =========================
  // FETCH CATEGORIES (dedicated API endpoint, like doc2)
  // =========================
  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const res = await axios.get(`${API}/superadmin/category-list`);
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  // =========================
  // FETCH EMPLOYEES / ADDED BY (dedicated API endpoint, like doc2)
  // =========================
  const fetchEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await axios.get(
        `${API}/superadmin/employee-list`,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setEmployees(res.data || []);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  };

  // =========================
  // FETCH DISTRICTS
  // =========================
  const fetchDistricts = async (state) => {
    try {
      if (!state || state === "All States") {
        setDistricts(["All Districts"]);
        return;
      }
      const res = await axios.get(`${API}/public/districts/${state}`);
      setDistricts(["All Districts", ...res.data]);
    } catch {
      toast.error("Failed to fetch districts");
    }
  };

  // =========================
  // FETCH CITIES
  // =========================
  const fetchCities = async (state, district) => {
    try {
      if (
        !state ||
        !district ||
        state === "All States" ||
        district === "All Districts"
      ) {
        setCities(["All Areas"]);
        return;
      }
      const res = await axios.get(`${API}/public/cities`, {
        params: { state, district },
      });
      setCities(["All Areas", ...(res.data.cities || [])]);
    } catch {
      toast.error("Failed to fetch cities");
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================
  useEffect(() => {
    fetchStores();
    fetchCategories();
    fetchEmployees();
  }, []);

  // POPULATE STATE OPTIONS FROM FETCHED STORES
  useEffect(() => {
    if (stores.length > 0) {
      const uniqueStates = [
        ...new Set(stores.map((s) => getStateName(s.state)).filter(Boolean)),
      ];
      setStates(["All States", ...uniqueStates]);
    }
  }, [stores]);

  // PRE-SELECT STATE FROM EMPLOYEE ACCESS
  useEffect(() => {
    if (employeeAccess?.state) {
      setStateFilter(employeeAccess.state);
      fetchDistricts(employeeAccess.state);
    }
  }, [employeeAccess]);

  // =========================
  // STATE CHANGE
  // =========================
  const handleStateChange = async (state) => {
    setStateFilter(state);
    setDistrictFilter("All Districts");
    setAreaFilter("All Areas");
    setCities(["All Areas"]);
    await fetchDistricts(state);
  };

  // =========================
  // DISTRICT CHANGE
  // =========================
  const handleDistrictChange = async (district) => {
    setDistrictFilter(district);
    setAreaFilter("All Areas");
    await fetchCities(stateFilter, district);
  };

  // =========================
  // UPDATE STORE STATUS
  // =========================
  const updateStoreStatus = async (id, status) => {
    try {
      const res = await axios.put(
        `${API}/access/approval-employee/store-status/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      toast.success(res.data.message || `Store ${status} successfully`);
      fetchStores();
      if (selectedStore?.id === id) {
        setSelectedStore((prev) => ({ ...prev, status }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  // =========================
  // CLEAR FILTERS
  // =========================
  const clearFilters = () => {
    setStoreNameFilter("");
    setMobileFilter("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setAddedByFilter("All");
    setAreaFilter("All Areas");

    // Only reset state/district if employee doesn't have them locked
    if (!hasEmployeeState) {
      setStateFilter("All States");
      setDistrictFilter("All Districts");
      setDistricts(["All Districts"]);
    } else if (!hasEmployeeDistricts) {
      setDistrictFilter("All Districts");
    }

    setCities(["All Areas"]);
  };

  // =========================
  // FILTER STORES
  // =========================
  const filteredStores = stores.filter((store) => {
    const matchesStatus =
      statusFilter === "All" || store.status === statusFilter;

    // Use helpers to normalize object or string values (like doc2)
    const matchesState =
      stateFilter === "All States" ||
      getStateName(store.state) === stateFilter;

    const matchesDistrict =
      districtFilter === "All Districts" ||
      getDistrictName(store.district) === districtFilter;

    const matchesArea =
      areaFilter === "All Areas" || getCityName(store.city) === areaFilter;

    const matchesStoreName =
      storeNameFilter === "" ||
      store.store_name?.toLowerCase().includes(storeNameFilter.toLowerCase());

    const matchesMobile =
      mobileFilter === "" || store.phone?.includes(mobileFilter);

    // Compare by category ID with loose == (handles string/number mismatch), like doc2
    const matchesCategory =
      categoryFilter === "All" ||
      getCategoryId(store.category_id) == categoryFilter;

    // Compare by employee ID, like doc2
    const matchesAddedBy =
      addedByFilter === "All" || store.created_by === addedByFilter;

    return (
      matchesStatus &&
      matchesState &&
      matchesDistrict &&
      matchesArea &&
      matchesStoreName &&
      matchesMobile &&
      matchesCategory &&
      matchesAddedBy
    );
  });

  // =========================
  // STATS
  // =========================
  const totalStores = stores.length;
  const approvedStores = stores.filter((s) => s.status === "approved").length;
  const rejectedStores = stores.filter((s) => s.status === "rejected").length;
  const pendingStores = stores.filter((s) => s.status === "pending").length;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Partner Stores</h2>

          {/* ACCESS BADGE */}
          {employeeAccess && (
            <div className="flex items-center gap-2 mt-1">
              <ShieldCheck className="w-4 h-4 text-pink-500" />
              <span className="text-sm text-gray-500">
                Access:{" "}
                <span className="font-semibold text-pink-500 capitalize">
                  {employeeAccess.access_type}
                </span>{" "}
                — {employeeAccess.state}
                {employeeAccess.districts?.length > 0 &&
                  ` (${employeeAccess.districts.join(", ")})`}
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("table")}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              viewMode === "table"
                ? "bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-lg"
                : "backdrop-blur-md bg-white/50 text-gray-700 hover:bg-white/70"
            }`}
          >
            <List className="w-4 h-4" />
            Table View
          </button>

          <button
            onClick={() => setViewMode("grouped")}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              viewMode === "grouped"
                ? "bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-lg"
                : "backdrop-blur-md bg-white/50 text-gray-700 hover:bg-white/70"
            }`}
          >
            <Map className="w-4 h-4" />
            Location View
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard hover>
          <div className="p-6">
            <div className="p-3 rounded-xl bg-pink-500 text-white w-fit mb-4">
              <Store className="w-6 h-6" />
            </div>
            <div className="text-gray-600 text-sm mb-1">Total Stores</div>
            <div className="font-bold text-3xl">{totalStores}</div>
          </div>
        </GlassCard>

        <GlassCard hover>
          <div className="p-6">
            <div className="p-3 rounded-xl bg-green-500 text-white w-fit mb-4">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="text-gray-600 text-sm mb-1">Approved Stores</div>
            <div className="font-bold text-3xl">{approvedStores}</div>
          </div>
        </GlassCard>

        <GlassCard hover>
          <div className="p-6">
            <div className="p-3 rounded-xl bg-red-500 text-white w-fit mb-4">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="text-gray-600 text-sm mb-1">Rejected Stores</div>
            <div className="font-bold text-3xl">{rejectedStores}</div>
          </div>
        </GlassCard>

        <GlassCard hover>
          <div className="p-6">
            <div className="p-3 rounded-xl bg-yellow-100 text-yellow-700 w-fit mb-4">
              <Clock3 className="w-6 h-6" />
            </div>
            <div className="text-gray-600 text-sm mb-1">Pending Stores</div>
            <div className="font-bold text-3xl">{pendingStores}</div>
          </div>
        </GlassCard>
      </div>

      {viewMode === "table" ? (
        <>
          {/* FILTERS */}
          <GlassCard>
            <div className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                {/* STORE NAME */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Store Name</label>
                  <input
                    type="text"
                    value={storeNameFilter}
                    onChange={(e) => setStoreNameFilter(e.target.value)}
                    placeholder="Search store..."
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all placeholder-gray-500"
                  />
                </div>

                {/* MOBILE */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Mobile Number</label>
                  <input
                    type="text"
                    value={mobileFilter}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, "");
                      if (value.length <= 10) setMobileFilter(value);
                    }}
                    placeholder="10 digit number"
                    maxLength={10}
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all placeholder-gray-500"
                  />
                </div>

                {/* STATE — hidden if employee already has a state */}
                {!hasEmployeeState && (
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">State</label>
                    <select
                      value={stateFilter}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all"
                    >
                      {states.map((state) => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* DISTRICT — hidden if employee already has districts */}
                {!hasEmployeeDistricts && (
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">District</label>
                    <select
                      value={districtFilter}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all"
                    >
                      {districts.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* AREA — always shown */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Area</label>
                  <select
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* STATUS */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all"
                  >
                    {["All", "pending", "approved", "rejected"].map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CATEGORY — fetched from API, keyed by id, like doc2 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2 flex items-center gap-1">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(
                        isNaN(Number(e.target.value))
                          ? e.target.value
                          : Number(e.target.value)
                      )
                    }
                    disabled={loadingCategories}
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all disabled:opacity-50"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ADDED BY — fetched from API, keyed by employee id, like doc2 */}
                <div>
                  <label className="block text-sm text-gray-600 mb-2 flex items-center gap-1">
                    Added By
                  </label>
                  <select
                    value={addedByFilter}
                    onChange={(e) =>
                      setAddedByFilter(
                        isNaN(Number(e.target.value))
                          ? e.target.value
                          : Number(e.target.value)
                      )
                    }
                    disabled={loadingEmployees}
                    className="w-full px-4 py-2 rounded-xl bg-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400/50 transition-all disabled:opacity-50"
                  >
                    <option value="All">All Employees</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CLEAR */}
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-lg hover:shadow-xl"
                  >
                    Clear Filters
                  </button>
                </div>

              </div>
            </div>
          </GlassCard>

          {/* TABLE */}
          <GlassCard>
            <div className="overflow-x-auto">
              {loadingStores ? (
                <div className="p-10 text-center flex items-center justify-center gap-3">
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Loading stores...</span>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/30">
                      <th className="text-left p-4 text-gray-700">#</th>
                      <th className="text-left p-4 text-gray-700">Store Name</th>
                      <th className="text-left p-4 text-gray-700">Mobile</th>
                      <th className="text-left p-4 text-gray-700">Location</th>
                      <th className="text-left p-4 text-gray-700">Category</th>
                      <th className="text-left p-4 text-gray-700">Added By</th>
                      <th className="text-left p-4 text-gray-700">Status</th>
                      <th className="text-left p-4 text-gray-700">Date Added</th>
                      <th className="text-left p-4 text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStores.length > 0 ? (
                      filteredStores.map((store, index) => (
                        <tr
                          key={store.id}
                          className="border-b border-white/20 hover:bg-white/40 transition-colors"
                        >
                          <td className="p-4 font-semibold text-gray-800">{index + 1}</td>

                          <td className="p-4 font-semibold text-gray-800">{store.store_name}</td>

                          <td className="p-4 text-gray-600">{store.phone}</td>

                          <td className="p-4">
                            <div className="text-gray-800 text-sm">
                              {getStateName(store.state)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {getDistrictName(store.district)} •{" "}
                              {getCityName(store.city)}
                            </div>
                          </td>

                          <td className="p-4">
                            {store.category_name ? (
                              <span className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs">
                                {getCategoryName(store.category_name)}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">—</span>
                            )}
                          </td>

                          <td className="p-4 text-gray-600 text-sm">
                            {store.created_by_employee?.name || (
                              <span className="text-gray-400">—</span>
                            )}
                          </td>

                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm ${
                                store.status === "approved"
                                  ? "bg-green-100 text-green-700"
                                  : store.status === "rejected"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {store.status?.charAt(0).toUpperCase() +
                                store.status?.slice(1)}
                            </span>
                          </td>

                          <td className="p-4 text-gray-600">
                            {new Date(store.createdAt).toLocaleDateString()}
                          </td>

                          <td className="p-4">
                            <div className="flex gap-2">
                              {/* VIEW */}
                              <button
                                onClick={() => setSelectedStore(store)}
                                className="p-2 rounded-lg bg-gradient-to-r from-pink-500 to-pink-400 text-white hover:shadow-lg transition-all"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* APPROVE */}
                              {store.status !== "approved" && (
                                <button
                                  onClick={() =>
                                    updateStoreStatus(store.id, "approved")
                                  }
                                  className="p-2 rounded-lg bg-green-500 hover:bg-green-600 text-white transition-all"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}

                              {/* REJECT */}
                              {store.status !== "rejected" && (
                                <button
                                  onClick={() =>
                                    updateStoreStatus(store.id, "rejected")
                                  }
                                  className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-all"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={9}
                          className="p-10 text-center text-gray-500 font-medium"
                        >
                          No stores found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </GlassCard>
        </>
      ) : (
        <LocationGroupedView />
      )}

      {/* DETAILS MODAL */}
      {selectedStore && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-end z-50">
          <div className="h-full w-full max-w-md animate-slide-in-right">
            <GlassCard className="h-full rounded-none overflow-y-auto">
              <div className="p-6">
                {/* MODAL HEADER */}
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-bold">Store Details</h3>
                  <button
                    onClick={() => setSelectedStore(null)}
                    className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* SHOP IMAGE */}
                <div className="text-sm text-gray-600 mb-1">Store Image</div>
                <div className="aspect-video rounded-xl bg-gradient-to-br from-pink-200 to-purple-200 mb-4 flex items-center justify-center overflow-hidden">
                  {selectedStore.shop_image ? (
                    <img
                      src={`${IMG}/uploads/${selectedStore.shop_image}`}
                      alt="Store"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-sm">No Image</div>
                  )}
                </div>

                {/* ID PROOF */}
                <div className="text-sm text-gray-600 mb-1">ID Proof</div>
                <div className="aspect-video rounded-xl bg-gradient-to-br from-pink-200 to-purple-200 mb-6 flex items-center justify-center overflow-hidden">
                  {selectedStore.id_proof ? (
                    <img
                      src={`${IMG}/uploads/${selectedStore.id_proof}`}
                      alt="ID Proof"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-sm">No Image</div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Store Name</div>
                    <div className="font-semibold text-gray-800">
                      {selectedStore.store_name}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Owner Name</div>
                    <div className="flex items-center gap-2 text-gray-800">
                      <User className="w-4 h-4" />
                      {selectedStore.owner_name}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Mobile Number</div>
                    <div className="flex items-center gap-2 text-gray-800">
                      <Phone className="w-4 h-4" />
                      {selectedStore.phone}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Full Address</div>
                    <div className="flex items-start gap-2 text-gray-800">
                      <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                      <div>{selectedStore.address}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Location</div>
                    <div className="text-gray-800">
                      {getStateName(selectedStore.state)} →{" "}
                      {getDistrictName(selectedStore.district)} →{" "}
                      {getCityName(selectedStore.city)}
                    </div>
                  </div>

                  {/* CATEGORY IN MODAL */}
                  {selectedStore.category_name && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Category</div>
                      <div className="flex items-center gap-2 text-gray-800">
                        <Tag className="w-4 h-4" />
                        <span className="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-700 text-sm font-medium">
                          {getCategoryName(selectedStore.category_name)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* ADDED BY IN MODAL */}
                  {selectedStore.created_by_employee?.name && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Added By</div>
                      <div className="flex items-center gap-2 text-gray-800">
                        <UserCheck className="w-4 h-4" />
                        {selectedStore.created_by_employee.name}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Status</div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        selectedStore.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : selectedStore.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {selectedStore.status?.charAt(0).toUpperCase() +
                        selectedStore.status?.slice(1)}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-1">Date Added</div>
                    <div className="flex items-center gap-2 text-gray-800">
                      <Calendar className="w-4 h-4" />
                      {new Date(selectedStore.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {/* QUICK ACTIONS IN MODAL */}
                  <div className="border-t border-white/30 pt-4">
                    <div className="text-sm text-gray-600 mb-3">Quick Actions</div>
                    <div className="flex gap-3">
                      {selectedStore.status !== "approved" && (
                        <button
                          onClick={() =>
                            updateStoreStatus(selectedStore.id, "approved")
                          }
                          className="flex-1 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                      )}
                      {selectedStore.status !== "rejected" && (
                        <button
                          onClick={() =>
                            updateStoreStatus(selectedStore.id, "rejected")
                          }
                          className="flex-1 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      )}
                      {selectedStore.status !== "pending" && (
                        <button
                          onClick={() =>
                            updateStoreStatus(selectedStore.id, "pending")
                          }
                          className="flex-1 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-white font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <Clock3 className="w-4 h-4" />
                          Pending
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}