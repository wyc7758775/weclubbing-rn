import React from 'react'
import { Image, View } from 'react-native'
import ColumnCell from '../design/ColumnCell'
import { MINE_STORN, MINE_STORN2, MINE_STORN3, OFFICIAL_STORN} from '../assets/contants'
import api from '../../../core/api'
import styles from '../../../core/styles'
import Display from '../../../core/Display'
import * as _ from 'lodash';

const MineStore = ({ data }) => {
    const { navRouter, merchantData, otherReaPoint, merchantTemplate, isMerchantCheckIn } = data

    if (!isShowMineStore()) return null

    const { live, goods, order, product, news, file, info, template, agent, clerk } = merchantData.myMerchant
    const FirstIcon = [live, goods, order, product]
    const SecondIcon = [agent, clerk, file, news]
    const TreeIcon = [news, info, template, order]

    function isShowMineStore() {
        if (!merchantData) return null
        if (!merchantData.myMerchant) return null
        if (_.isEmpty(merchantData.myMerchant)) return null
        if (!(api.d.user && api.d.user.merchantCode)) return null

        return 1;
    }

    function packRed(targetIconArray) {
        targetIconArray.forEach(element => {
            if (element.name === '商品管理') {
                element.redNum = otherReaPoint['红点-商品管理']
            } else if (element.name === '订单管理') {
                element.redNum = otherReaPoint['红点-订单管理']
            } else if (element.name === '货源管理') {
                element.redNum = otherReaPoint['红点-货源管理']
            } else if (element.name === '业务团队') {
                element.redNum = otherReaPoint['红点-业务团队']
            } else if (element.name === '企业信息') {
                element.redNum = otherReaPoint['红点-企业信息']
            }
        })

        return targetIconArray
    }

    function getIconArray(data, targetIconArray, targetEvent) {
        const filterResult = targetIconArray.filter((item, index) => {
            if (data[index] || (index === targetEvent)) {
                return true
            }
        })

        return filterResult
    }

    // 自定义货源图标
    function packParticularlyProduct() {
        let tempArray = _.cloneDeep(MINE_STORN)
        tempArray.forEach(item =>{
            if(item.name == "货源管理" && !product){
                let icon = require('../images/icon_fabu_grey.png')
                let forbid = false
                if (merchantData.merchantType === 'branchStore') {
                    forbid = true
                    icon = require('../images/icon_fabu_fobbin.png')
                }
                item.icon = icon;
                item.forbid = forbid;
                item.isGrey = true;
            }
        })

        return tempArray
    }
    
    // 生成要展示的按钮：二维数组
    function buttons() {
        if (merchantData.official) {
            return [OFFICIAL_STORN, [], []]
        }
        
        let mine_store_pack = packParticularlyProduct()
        let tempArray = [...mine_store_pack, ...MINE_STORN2, ...MINE_STORN3]
        let autoArray = [...FirstIcon, ...SecondIcon, ...TreeIcon ]

        let packRedIcons = _.cloneDeep(getIconArray(autoArray, packRed(tempArray), 3))

        return [
            packRedIcons.slice(0, 4),
            packRedIcons.slice(4, 8),
            packRedIcons.slice(8),
        ]

    }

    function titleNavRouter() {
        if (!api.d.user || !api.d.user.merchantCode) return
        navRouter({
            key: 'GuideRealEstate', options: {
                code: api.d.user && api.d.user.merchantCode
            }
        })
    }

    function navMerchantName() {
        return api.d.user && api.d.user.merchantCode && api.d.user.merchantType !== '365' ? '进入企业' : ''
    }

    function contentView() {
        const IconArray = buttons()
        const subName = navMerchantName()

        return (
            <View style={[styles.relative]}>
                <ColumnCell
                    titleName={'我的店铺'}
                    subName={subName}
                    handle={() => titleNavRouter()}
                    iconArray={IconArray}
                    iconNavRouter={navRouter}
                    isShowLineView={!merchantData.official}
                />
                {merchantTemplate && merchantTemplate === 'estate' ? <Image
                    resizeMode={'stretch'}
                    style={[styles.absolute, { top: 12, left: 16, width: Display.w1(30), height: Display.w1(30) }]}
                    source={require('../images/icon_real_estate.png')}
                /> : null}
            </View>
        )
    }
    if (!isMerchantCheckIn) {
        return null;
    }
    return contentView()
}


export default MineStore