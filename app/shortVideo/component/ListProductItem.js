import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import {Image, TouchableOpacity, View} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import TextView from "../../component/TextView";
import util from "../../core/util";
class ListProductItem extends PureComponent<{}> {
    static defaultProps = {
        data: null,
        onPress: null,
    };

    props: {
        data: any,
        onPress: PropTypes.func,
    };

    render() {
        const { data } = this.props;
        const orderEvent = data.orderEvent;
        if(!data || !orderEvent){
            return null
        }

        let image = '';
        if (orderEvent.image) {
            try {
                var file = JSON.parse(orderEvent.image)
                image = file.illustration[0];
            } catch (e) {
            }
        }
        const img = {uri:image};
        const productInfo = orderEvent.name ? orderEvent.name :'名称' ;
        const productPrice = orderEvent.minPrice ? util.fen2yuan(orderEvent.minPrice) :'' ;
        let value = '商品';
        let bgColor = '#FF6F00'
        const typeCode = orderEvent.typeCode ? orderEvent.typeCode:'';


        if (typeCode == 'virtual') {
            value = '虚拟商品';
            bgColor = '#FFB74D'
        } else if (typeCode == 'deposit') {
            value = '定金商品';
            bgColor = '#FFB74D'
        } else if (typeCode == 'logistics') {
            value = '物流商品';
            bgColor = '#FF6F00'
        } else if (typeCode == 'service') {
            value = '到店商品';
            bgColor = '#2E6DFF'
        } else if (typeCode === 'estate') {
            value = '定金商品';
            bgColor = '#2E6DFF'
        }

        return (
            <View style={[
                styles.editLine,
                {
                    borderRadius:Display.w1(12),
                    height:Display.w1(83),
                    width:Display.w1(273),
                    backgroundColor:'#ffffff',
                    paddingRight:Display.w1(7),
                    paddingLeft:Display.w1(7),
                }
            ]
            }>
                <ImageCache
                    width={Display.w1(74)}
                    height={Display.w1(74)}
                    borderRadius={Display.w1(6)}
                    source={img}></ImageCache>
                <View style={{marginLeft:Display.w1(8)}}>
                    <TextView
                        numberOfLines={1}
                        style={{
                            fontSize:16,
                            color:global_mainColor.textBlack,
                            width:Display.w1(180)
                        }}
                    >{productInfo}</TextView>
                    <TextView style={{color:"#FF3B30", marginTop:Display.w1(5), fontSize:14, fontWeight:'500'}}>¥{productPrice}</TextView>
                    <TextView style={{marginTop:Display.w1(5), color:bgColor, fontSize:12}}>{value}</TextView>
                </View>
                {/*<TouchableOpacity style={[styles.absolute,{*/}
                    {/*bottom:Display.w1(5),*/}
                    {/*right:Display.w1(10)*/}
                {/*}]}>*/}
                    {/*<Image style={{*/}
                        {/*width:Display.w1(26),*/}
                        {/*height:Display.w1(26)*/}
                    {/*}} source={require("../img/shoppingCartB.png")}></Image>*/}
                {/*</TouchableOpacity>*/}
            </View>
        );
    }
}
export default ListProductItem;
