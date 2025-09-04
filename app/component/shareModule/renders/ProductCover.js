import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    Image,
} from 'react-native'
import styles from "../../../core/styles"
import * as Display from "../../../core/Display"
import TextView from "../../TextView"
import api from "../../../core/api"
import * as util from "../../../core/util";
import ImageCache from "../../ImageCache";

export default class ProductCover extends Component {
    constructor(props) {
        super(props)
    }
    props: {
        data: PropTypes.object,
        ref: PropTypes.any
    }
    render () {
        return (
            <View style={[styles.absolute, styles.middle, styles.center, {bottom:-600, backgroundColor:'#ffffff'}]}>
                { this.renderProduct() }
            </View>
        )
    }
    renderProduct = () => {
        if (!this.props.data) return
        const {data, ref, type, extraData} = this.props
        const {product, fileJson, onshelf} = data
        let fileUrls = fileJson ? JSON.parse(fileJson) : null
        let fileImg = ""
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0]
        }

        // 价格区间
        let minprice = "0"
        let maxprice = "0"
        if (onshelf && onshelf.onshelfSkus && onshelf.onshelfSkus.length > 0) {
            for (let i = 0; i < onshelf.onshelfSkus.length; i++) {
                var sku = onshelf.onshelfSkus[i]
                if (i > 0 && sku.price < minprice) {
                    minprice = sku.price
                } else {
                    minprice = sku.price
                }

                if (i > 0 && sku.price > maxprice) {
                    maxprice = sku.price
                } else {
                    maxprice = sku.price
                }
            }
            minprice = util.fen2yuan(minprice)
            maxprice = util.fen2yuan(maxprice)
        } else if (data.minPrice && data.maxPrice) {
            minprice = util.fen2yuan(data.minPrice)
            maxprice = util.fen2yuan(data.maxPrice)
        }

        if(data && data.minPriceYuan){
            minprice = data.minPriceYuan;
        }

        if(data && data.maxPriceYuan){
            maxprice = data.maxPriceYuan;
        }

        let price = minprice
        // if (minprice != maxprice && maxprice != "0") {
        //     price = minprice + "-" + maxprice
        // }
        // ⬇️ 房地产
        if (type === 'layout') {
            price = extraData? extraData.price: 0
            fileImg = extraData.estatePanoramicUrl
        }
        // ⬆️ 房地产



        let typeCode = product ? product.typeCode : null
        let strProductType = ''
        let distance = null
        if (typeCode == 'virtual') {
            strProductType = '虚拟商品';
        } else if (typeCode == 'logistics') {
            if (data.addressType == 'user') {
                strProductType = '物流商品';
            } else if (data.addressType == 'merchant') {
                strProductType = '到店商品';
            }
        } else if (typeCode == 'service') {
            strProductType = '到店商品';
        }

        let endTime = (new Date()).getTime();
        if (this.props.data && this.props.data.endTime) {
            endTime = this.props.data.endTime;
        }
        return (
            <View ref={ref} style={[{backgroundColor: "#ffffff", width: Display.w1(250), height: Display.w1(200)}]}>
                <View style={{height: Display.w1(26)}}>
                    <View style={[styles.line, styles.middle, {height: Display.w1(20)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <View>
                                <View style={{flex: 1}}></View>
                                <TextView style={{
                                    fontSize: 12,
                                    color: "#ff0011",
                                    marginBottom: 1,
                                    marginRight: Display.w1(6)
                                }}>¥</TextView>
                            </View>
                            <TextView style={{fontSize: 18, fontWeight: '500', color: "#ff0011"}}>{price}</TextView>
                        </View>
                        <View style={{marginLeft: Display.w1(10)}}>
                            <View style={{flex: 1}}></View>
                            <TextView style={[styles.fontDeep10, {marginBottom: 2}]}>{strProductType}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[styles.absolute, styles.middle, styles.center, {bottom: 0}]}>
                    <ImageCache onFinish={this.loadFinish} quality={100} thumbnailRatio={1} width={Display.w1(250)}
                                height={Display.w1(174)} style={{borderRadius: 3, resizeMode: 'cover'}}
                                source={api.toSource(fileImg)}/>
                </View>
            </View>
        );
    }

}
const curStyle = StyleSheet.create({
})
