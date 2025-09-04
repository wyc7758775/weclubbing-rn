import React from 'react'

import Cell from '../design/Cell'
import { INFO_MARKET } from '../assets/contants'
import api from '../../../core/api'
import CheckinConstant from '../../../merchantCheckin/CheckinConstant'

const ResourceMarket = (props) => {
    const { navRouter, merchantData } = props.data

    if (!merchantData.mySquare) return null

    const {product, staffing,  recommend} = merchantData.mySquare
    const isShows = [product, staffing,  recommend]

    function getIconArray() {

        return INFO_MARKET.filter((item, index) => {
            if (isShows[index]) {
                return true
            }
        })
    }

    // 是否显示货源广场出来 和企业招聘出来 -> 全部交给后台控制不用了
    function packPosition() {
        let merchantType = null
        if (api.d && api.d.user && api.d.user.merchantType) {
            merchantType = api.d.user.merchantType
        }

        return merchantType === CheckinConstant.personal365 || merchantType === CheckinConstant.personal365store
    }

    function ContentView() {
        const IconArray = getIconArray()

        return (
            <Cell
                titleName={'资询广场'}
                iconArray={IconArray}
                iconNavRouter={navRouter}
                paddingTop={true}
            />
        )
    }

    return ContentView()
}


export default ResourceMarket