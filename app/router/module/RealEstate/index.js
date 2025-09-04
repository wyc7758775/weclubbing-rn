
import RealEstate from "../../../RealEstate"
import ProjectListPage from '../../../RealEstate/pages/ProjectListByRealEstate'
import ProjectDetail from '../../../RealEstate/pages/ProjectDetail'
import LayoutDetail from '../../../RealEstate/pages/LayoutDetail'
import RealEstateGoodDetail from '../../../RealEstate/pages/GoodDetail/RealEstateGoodDetail'
import GoodListByRealEstate from '../../../RealEstate/pages/GoodListByRealEstate'
import ProductListByRealEstate from '../../../RealEstate/pages/ProductListByRealEstate'
// 引导页
import GuideRealEstate from '../../../RealEstate/GuideRealEstate'

export default {
    RealEstate : { screen: RealEstate },
    ProjectListPage: { screen: ProjectListPage },
    ProjectDetail: { screen: ProjectDetail },
    LayoutDetail: { screen: LayoutDetail },
    RealEstateGoodDetail: { screen: RealEstateGoodDetail },
    RealEstateGoodList: { screen: GoodListByRealEstate },
    ProductListByRealEstate: { screen: ProductListByRealEstate },
    GuideRealEstate: { screen: GuideRealEstate }
}
