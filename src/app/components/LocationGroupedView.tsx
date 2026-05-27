import { useEffect, useState } from "react";
import { GlassCard } from "./GlassCard";
import {
  ChevronDown,
  ChevronRight,
  Store,
  MapPin,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_URL;

interface StoreType {
  _id?: string;
  id?: number;
  storeName?: string;
  ownerName?: string;
  store_name?: string;
  owner_name?: string;
  status: string;
  category: any;
  state: any;
  district: any;
  city: any;
}

interface LocationData {
  [state: string]: {
    [district: string]: {
      [area: string]: StoreType[];
    };
  };
}

export function LocationGroupedView() {
  const [expandedStates, setExpandedStates] =
    useState<Set<string>>(new Set());

  const [expandedDistricts, setExpandedDistricts] =
    useState<Set<string>>(new Set());

  const [expandedAreas, setExpandedAreas] =
    useState<Set<string>>(new Set());

  const [storesData, setStoresData] =
    useState<StoreType[]>([]);

  const [loading, setLoading] =
    useState(true);

  // =========================
  // FETCH STORES
  // =========================
  const fetchStores = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem(
        "employee_token"
      );

      const res = await axios.get(
        `${API}/access/approval-employee/stores`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStoresData(res.data.stores || []);
    } catch (err) {
      toast.error(
        "Failed to fetch stores"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // =========================
  // GROUP DATA
  // =========================
  const groupedData: LocationData =
    storesData.reduce(
      (
        acc: LocationData,
        store: StoreType
      ) => {
        const state =
          typeof store.state ===
          "object"
            ? store.state?.name
            : store.state;

        const district =
          typeof store.district ===
          "object"
            ? store.district?.name
            : store.district;

        const city =
          typeof store.city ===
          "object"
            ? store.city?.name
            : store.city;

        // SAFE VALUES
        const safeState =
          state || "Unknown State";

        const safeDistrict =
          district ||
          "Unknown District";

        const safeCity =
          city || "Unknown Area";

        if (!acc[safeState]) {
          acc[safeState] = {};
        }

        if (
          !acc[safeState][safeDistrict]
        ) {
          acc[safeState][
            safeDistrict
          ] = {};
        }

        if (
          !acc[safeState][
            safeDistrict
          ][safeCity]
        ) {
          acc[safeState][
            safeDistrict
          ][safeCity] = [];
        }

        acc[safeState][
          safeDistrict
        ][safeCity].push(store);

        return acc;
      },
      {}
    );

  const toggleState = (
    state: string
  ) => {
    const newExpanded = new Set(
      expandedStates
    );

    if (newExpanded.has(state)) {
      newExpanded.delete(state);
    } else {
      newExpanded.add(state);
    }

    setExpandedStates(newExpanded);
  };

  const toggleDistrict = (
    key: string
  ) => {
    const newExpanded = new Set(
      expandedDistricts
    );

    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }

    setExpandedDistricts(
      newExpanded
    );
  };

  const toggleArea = (
    key: string
  ) => {
    const newExpanded = new Set(
      expandedAreas
    );

    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }

    setExpandedAreas(newExpanded);
  };

  // =========================
  // NO STORES
  // =========================
  if (
    !loading &&
    storesData.length === 0
  ) {
    return (
      <GlassCard>
        <div className="p-10 text-center">
          <div className="flex flex-col items-center gap-4">
            <Store className="w-12 h-12 text-gray-400" />

            <h2 className="text-xl font-semibold text-gray-700">
              No Stores Found
            </h2>

            <p className="text-gray-500 text-sm">
              There are currently no
              partner stores available.
            </p>
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-3">
      {Object.entries(groupedData).map(
        ([state, districts]) => {
          const stateStoreCount =
            Object.values(
              districts
            ).reduce(
              (sum, areas) =>
                sum +
                Object.values(
                  areas
                ).reduce(
                  (
                    s,
                    stores
                  ) =>
                    s +
                    stores.length,
                  0
                ),
              0
            );

          return (
            <GlassCard key={state}>
              <div>
                <button
                  onClick={() =>
                    toggleState(state)
                  }
                  className="w-full p-4 flex items-center justify-between hover:bg-white/40 transition-colors rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    {expandedStates.has(
                      state
                    ) ? (
                      <ChevronDown className="w-5 h-5 text-pink-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}

                    <MapPin className="w-5 h-5 text-pink-500" />

                    <span className="font-semibold text-gray-800">
                      {state}
                    </span>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm font-semibold">
                    {
                      stateStoreCount
                    }{" "}
                    stores
                  </span>
                </button>

                {expandedStates.has(
                  state
                ) && (
                  <div className="border-t border-white/30 px-4 py-2">
                    {Object.entries(
                      districts
                    ).map(
                      ([
                        district,
                        areas,
                      ]) => {
                        const districtKey = `${state}-${district}`;

                        const districtStoreCount =
                          Object.values(
                            areas
                          ).reduce(
                            (
                              s,
                              stores
                            ) =>
                              s +
                              stores.length,
                            0
                          );

                        return (
                          <div
                            key={
                              districtKey
                            }
                            className="ml-8 my-2"
                          >
                            <button
                              onClick={() =>
                                toggleDistrict(
                                  districtKey
                                )
                              }
                              className="w-full p-3 flex items-center justify-between hover:bg-white/30 transition-colors rounded-xl"
                            >
                              <div className="flex items-center gap-3">
                                {expandedDistricts.has(
                                  districtKey
                                ) ? (
                                  <ChevronDown className="w-4 h-4 text-purple-500" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-gray-500" />
                                )}

                                <span className="font-semibold text-gray-700">
                                  {
                                    district
                                  }
                                </span>
                              </div>

                              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm">
                                {
                                  districtStoreCount
                                }
                              </span>
                            </button>

                            {expandedDistricts.has(
                              districtKey
                            ) && (
                              <div className="ml-8 mt-2 space-y-2">
                                {Object.entries(
                                  areas
                                ).map(
                                  ([
                                    area,
                                    stores,
                                  ]) => {
                                    const areaKey = `${state}-${district}-${area}`;

                                    return (
                                      <div
                                        key={
                                          areaKey
                                        }
                                      >
                                        <button
                                          onClick={() =>
                                            toggleArea(
                                              areaKey
                                            )
                                          }
                                          className="w-full p-3 flex items-center justify-between hover:bg-white/30 transition-colors rounded-xl"
                                        >
                                          <div className="flex items-center gap-3">
                                            {expandedAreas.has(
                                              areaKey
                                            ) ? (
                                              <ChevronDown className="w-4 h-4 text-pink-400" />
                                            ) : (
                                              <ChevronRight className="w-4 h-4 text-gray-500" />
                                            )}

                                            <span className="text-gray-700">
                                              {
                                                area
                                              }
                                            </span>
                                          </div>

                                          <span className="px-2 py-1 rounded-full bg-pink-100 text-pink-700 text-xs">
                                            {
                                              stores.length
                                            }
                                          </span>
                                        </button>

                                        {expandedAreas.has(
                                          areaKey
                                        ) && (
                                          <div className="ml-8 mt-2 space-y-2">
                                            {stores.map(
                                              (
                                                store,
                                                index
                                              ) => (
                                                <div
                                                  key={
                                                    store._id ||
                                                    store.id ||
                                                    index
                                                  }
                                                  className="p-3 rounded-xl bg-white/50 hover:bg-white/70 transition-colors"
                                                >
                                                  <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                      <Store className="w-4 h-4 text-gray-500" />

                                                      <div>
                                                        <div className="font-semibold text-gray-800 text-sm">
                                                          {store.store_name ||
                                                            store.storeName ||
                                                            "Unnamed Store"}
                                                        </div>

                                                        <div className="text-xs text-gray-600">
                                                          {store.owner_name ||
                                                            store.ownerName ||
                                                            "Unknown Owner"}
                                                        </div>
                                                      </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                                                        {typeof store.category ===
                                                        "object"
                                                          ? store
                                                              .category
                                                              ?.name ||
                                                            "No Category"
                                                          : store.category ||
                                                            "No Category"}
                                                      </span>

                                                      <span
                                                        className={`px-2 py-1 rounded-full text-xs ${
                                                          store.status ===
                                                          "approved"
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-yellow-100 text-yellow-700"
                                                        }`}
                                                      >
                                                        {store.status
                                                          ? store.status.charAt(
                                                              0
                                                            ).toUpperCase() +
                                                            store.status.slice(
                                                              1
                                                            )
                                                          : "Pending"}
                                                      </span>
                                                    </div>
                                                  </div>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            </GlassCard>
          );
        }
      )}
    </div>
  );
}