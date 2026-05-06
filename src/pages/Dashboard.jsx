import { useEffect, useMemo, useState } from "react";
import { FaLeaf, FaUsers, FaBoxOpen, FaChartLine } from "react-icons/fa";
import { api } from "../api";
import PlantLoading from "../components/PlantLoading";

function Dashboard() {
  const [plants, setPlants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
//done
  useEffect(() => {
    const fetchPlants = async () => {
      try {
        const response = await api.get("/plants");
        const payload = response?.data?.data ?? response?.data ?? [];
        setPlants(Array.isArray(payload) ? payload : []);
      } catch (error) {
        console.error("Unable to fetch plants:", error);
        setErrorMessage(error?.message ?? "Unable to load plants. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlants();
  }, []);
  //done

  const totalPlants = plants.length;
  const estimatedCounts = plants.reduce(
    (total, plant) => total + Number(plant.estimated_count ?? 0),
    0
  );

  const latestPlanting = useMemo(() => {
    if (!plants.length) return "-";

    const latestDate = plants.reduce((current, plant) => {
      const plantDate = new Date(plant.date_planted);
      return !current || plantDate > current ? plantDate : current;
    }, null);

    if (!latestDate || Number.isNaN(latestDate.getTime())) {
      return "-";
    }

    return latestDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [plants]);

  const trackedVarieties = useMemo(() => {
    return new Set(plants.map((plant) => plant.variety).filter(Boolean)).size;
  }, [plants]);

  const stats = useMemo(
    () => [
      {
        title: "Total Plants",
        value: totalPlants.toString(),
        icon: FaLeaf,
        color: "bg-green-100 text-green-600",
      },
      {
        title: "Estimated Counts",
        value: estimatedCounts.toLocaleString(),
        icon: FaUsers,
        color: "bg-blue-100 text-blue-600",
      },
      {
        title: "Tracked Varieties",
        value: trackedVarieties.toString(),
        icon: FaBoxOpen,
        color: "bg-yellow-100 text-yellow-600",
      },
      {
        title: "Latest Planting",
        value: latestPlanting,
        icon: FaChartLine,
        color: "bg-purple-100 text-purple-600",
      },
    ],
    [totalPlants, estimatedCounts, trackedVarieties, latestPlanting]
  );

  const sortedPlants = useMemo(
    () => [...plants].sort((a, b) => {
      const dateA = new Date(a.date_planted).getTime();
      const dateB = new Date(b.date_planted).getTime();
      return dateB - dateA;
    }),
    [plants]
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      {errorMessage && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div
                className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}
              >
                <stat.icon className="text-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Plants</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Variety</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Estimated Count</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date Planted</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-20">
                    <PlantLoading size="2xl" variant="pulse" text="Loading plants..." />
                  </td>
                </tr>
              ) : sortedPlants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-gray-500">
                    No plants available.
                  </td>
                </tr>
              ) : (
                sortedPlants.map((plant) => (
                  <tr
                    key={`plant-${plant.id}`}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm text-gray-600">{plant.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-800">{plant.variety || "-"}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{plant.estimated_count ?? "-"}</td>
                    <td className="py-3 px-4 text-sm text-gray-800 font-medium">
                      {plant.date_planted
                        ? new Date(plant.date_planted).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;