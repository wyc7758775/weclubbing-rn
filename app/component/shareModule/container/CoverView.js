import React, { Component } from 'react'
import {
    View
} from 'react-native'
import PropTypes from 'prop-types'
import MerchantCover from "../renders/MerchantCover"
import ProductCover from "../renders/ProductCover"
import ClerkCover from '../renders/ClerkCover'


export default class CoverView extends Component {
    constructor(props) {
        super(props)
    }
    props: {
        type: PropTypes.string,
        data: PropTypes.any,
        ref: PropTypes.any,
        extraData: PropTypes.object
    }
    render() {
        const { type } = this.props
        if (type === 'estate' || type === 'merchant') {
            return this.EstateMerchantCoverView()
        } else if (type === 'estateProject' || type === 'layout' || type === 'shopProduct') {
            return this.ShopGoodCoverView()
        } else if (type === 'clerk') {
          return this.ClerkCoverView()
        } else {
            return (<View style={{backgroundColor:"#ffffff"}}></View>)
        }
    }
    // 1. 房地产商家主页和电商版商家封面
    EstateMerchantCoverView = () => {
        let { ref, data, extraData } = this.props
        return (
            <MerchantCover extraData={extraData} data={data} ref={ref}/>
        )
    }
    // 2. 电商版商品主页、户型、房地产商品
    ShopGoodCoverView = () => {
        let { ref, data, type, extraData } = this.props
        return (
            <ProductCover type={type} extraData={extraData} data={data} ref={ref}/>
        )
    }
    // 3. 名片主页
    ClerkCoverView = () => {
        let { ref, data, type, extraData } = this.props
        return (
            <ClerkCover type={type} extraData={extraData} data={data} ref={ref}/>
        )
    }
    // 4. 动态
}
