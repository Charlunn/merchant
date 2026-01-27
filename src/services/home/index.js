import { DATA_MODE } from "@/config/dataMode"
import { getHomeBlocksApi } from "./api"
import { getHomeBlocksMock } from "./mock"

export async function getHomeBlocks() {
  const result = DATA_MODE === "mock" ? await getHomeBlocksMock() : await getHomeBlocksApi()
  // console.log(`[services/home] 数据源: ${DATA_MODE}, blocks数量: ${Array.isArray(result) ? result.length : 0}`)
  return result
}
