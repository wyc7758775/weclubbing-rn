import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    ListView,
    DeviceEventEmitter,
    Platform,
    ImageBackground, Text
} from "react-native";

import press from "./core/press";
import styles from "./core/styles";
import Display from "./core/Display";
import util from "./core/util";
import api from "./core/api";
import TextView from "./component/TextView";
import ImageCache from "./component/ImageCache";
import Toast from "react-native-root-toast";

//活动item
class MerchantDragonListItem extends PureComponent<{}> {

    constructor(props) {
        super(props);

        this.state = {
            iWidth: Display.w1(165),
            iHeight: Display.w1(185),
            isShow: false
        }

    }

    static defaultProps = {
        data: null,
        onPress: null,
        activityCode: null,
        onPressShare: null,
        openDetail: null,
        AnalyticsTypeStr: '',
        pressEnable: true,
    };

    props: {
        data: any,
        onPress: any,
        activityCode: any,
        onPressShare: any,
        openDetail: any,
        AnalyticsTypeStr: PropTypes.string,
        pressEnable: PropTypes.bool,
    };

    componentDidMount() {
        // if (this.props.data) {
        //     api.merchantInfo(this.code, this.merchantInfoSuccess, this.merchantInfoError);
        // }

        //瀑布流图片宽高
        // var data = this.props.data;
        // if (data) {
        //     var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        //     var fileImg = "";
        //     if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
        //         fileImg = fileUrls.illustration[0];
        //         Image.getSize(fileImg, (width, height) => {
        //             var h = this.state.iWidth * height/width;
        //             this.setState({iHeight:Math.max(h, Display.w1(185))});
        //         })
        //     }
        // }
    }

    componentWillUnmount() {
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare = () => {
        if (this.props.onPressShare) {
            this.props.onPressShare(this.props.data);
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        let params = {};
        params.code = this.props.data.code;
        if (this.state.isShow === false) {
            if (this.props.pressEnable) {
                this.setState({isShow: true});
                params.isShow = true;
                DeviceEventEmitter.emit('ChoosePosterProductName', params);
            } else {
                Toast.show('您最多只能选择8个商品！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        } else {
            this.setState({isShow: false});
            params.isShow = false;
            DeviceEventEmitter.emit('ChoosePosterProductName', params);
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        let fileUrls = null;
        try {
            if (data.fileJson) {
                fileUrls = JSON.parse(data.fileJson)
            }
        } catch (e) {
        }
        let fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        let merchant = data.merchant;
        let product = data.product;

        let typeCode = product ? product.typeCode : null;
        let distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        //货源类型view
        let productTypeView = null;
        let logisticsView = <View style={[styles.editLine, {borderColor: "#ff6f00", borderWidth: 1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingRight: 2, paddingLeft: 2}]}>
                <TextView style={{fontSize: 10, color: "#ffffff"}}>邮</TextView>
            </View>
            <TextView style={{fontSize: 10, color: "#ff6f00", marginRight: 2, marginLeft: 2}}>物流商品</TextView>
        </View>;

        let serviceView = <View style={[styles.editLine, {borderColor: global_mainColor.mainColor, borderWidth: 1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingRight: 2, paddingLeft: 2}]}>
                <TextView style={{fontSize: 10, color: "#ffffff"}}>自</TextView>
            </View>
            <TextView style={{fontSize: 10, color: global_mainColor.mainColor, marginRight: 2, marginLeft: 2}}>到店商品</TextView>
        </View>;

        if (typeCode == 'virtual') {
            productTypeView =
                <View style={[styles.editLine, {borderColor: "#FFB74D", borderWidth: 1, borderRadius: 4}]}>
                    <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight: 2, paddingLeft: 2}]}>
                        <TextView style={{fontSize: 10, color: "#ffffff"}}>虚</TextView>
                    </View>
                    <TextView style={{fontSize: 10, color: "#FFB74D", marginRight: 2, marginLeft: 2}}>虚拟商品</TextView>
                </View>;

        } else if (typeCode == 'deposit') {
            productTypeView =
                <View style={[styles.editLine, {borderColor: "#FFB74D", borderWidth: 1, borderRadius: 4}]}>
                    <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight: 2, paddingLeft: 2}]}>
                        <TextView style={{fontSize: 10, color: "#ffffff"}}>订</TextView>
                    </View>
                    <TextView style={{fontSize: 10, color: "#FFB74D", marginRight: 2, marginLeft: 2}}>定金商品</TextView>
                </View>;
        } else if (typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        } else if (typeCode == 'service') {
            productTypeView = serviceView;
        } else if (typeCode === 'estate') {
            productTypeView = <View style={[styles.editLine]}>
                <View style={[styles.centerView, {
                    backgroundColor: global_mainColor.mainColor,
                    width: Display.w1(16),
                    height: Display.w1(16),
                    borderRadius: Display.w1(8)
                }]}>
                    <TextView style={{
                        fontSize: 10,
                        color: "#ffffff",
                        textAlign: 'center',
                        lineHeight: Display.w1(16)
                    }}>定</TextView>
                </View>
                <TextView style={{fontSize: 10, color: global_mainColor.mainColor, marginRight: 2, marginLeft: 2}}>定金商品</TextView>
            </View>;
        }
        //价格区间
        let minprice = data.minPrice ? util.fen2yuan(data.minPrice) : "0";
        let maxprice = data.maxPrice ? util.fen2yuan(data.maxPrice) : "0";

        if (data.minPrice === undefined || data.minPrice === null) {
            if (data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0) {
                for (let i = 0; i < data.onshelf.onshelfSkus.length; i++) {
                    let sku = data.onshelf.onshelfSkus[i];
                    if (i > 0 && sku.price < minprice) {
                        minprice = sku.price;
                    } else {
                        minprice = sku.price;
                    }

                    if (i > 0 && sku.price > maxprice) {
                        maxprice = sku.price;
                    } else {
                        maxprice = sku.price;
                    }
                }
                minprice = util.fen2yuan(minprice);
                maxprice = util.fen2yuan(maxprice);
            }
        }

        let price = minprice;
        let merchantHead = "";
        if (merchant && merchant.bgUrls && merchant.bgUrls.length > 0) {
            merchantHead = api.toSource(merchant.bgUrls[0]);
        }

        let total = null;
        if (data.total !== undefined) {
            total = data.total;
        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={this.openDetail} style={{
                backgroundColor: "#ffffff",
                width: Display.w1(165),
                height: Display.w1(290),
                borderRadius: Display.w1(10),
                position: 'relative',
            }}>
                {
                    this.state.isShow ?
                        <View style={{
                            backgroundColor: 'rgba(3, 3, 3, 0.8)',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: '100%',
                            height: Display.w1(290),
                            justifyContent: 'center',
                            alignItems: 'center',
                            zIndex: 1000,
                            borderRadius: Display.w1(10)
                        }}>
                            <View style={{marginBottom: Display.w1(12)}}>
                                <Image style={{
                                    width: Display.w1(33),
                                    height: Display.w1(33),
                                    tintColor: '#fff'
                                }} source={require('./share/img/icon_success.png')}/>
                            </View>
                            <View><Text style={{color: '#fff', fontSize: Display.w1(14)}}>已选择</Text></View>
                        </View> : null
                }

                <ImageCache thumbnailRatio={1} width={Display.w1(165)} borderRadius={8}
                            height={Display.w1(175)} resizeMode={'cover'}
                            source={api.toSource(fileImg)}/>
                <ImageBackground
                    style={{width: Display.w1(165), height: Display.w1(115)}}
                    source={require('./RealEstate/images/goodBg.png')}
                    imageStyle={{borderRadius: Display.w1(10)}}
                >
                    <View style={{
                        // marginTop: -Display.w1(10),
                        height: Display.w1(115),
                        backgroundColor: typeCode === 'estate' ? '' : '#ffffff',
                        borderRadius: Display.w1(10)
                    }}>
                        <View style={{
                            height: Display.w1(30),
                            marginTop: Display.w1(8),
                            marginLeft: Display.w1(4),
                            marginRight: Display.w1(4)
                        }}>
                            <TextView style={{width: Display.w1(153), fontSize: 14, color: '#202020'}}
                                      ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                        </View>
                        <View style={[styles.line, styles.middle, {
                            marginTop: Display.w1(5),
                            marginLeft: Display.w1(8)
                        }]}>
                            <View style={[styles.line, styles.bottom, styles.flex]}>
                                <TextView style={{fontSize: 12, color: "#ff6f00"}}>¥</TextView>
                                <TextView style={{fontSize: 16, color: "#ff6f00"}}>{price}</TextView>
                            </View>
                        </View>
                        <View style={[styles.editLine, {marginLeft: Display.w1(8), marginTop: Display.w1(8)}]}>
                            {productTypeView}
                            {
                                api.d.event_hidden == 1 && Platform.OS === "ios" || typeCode === 'estate' ? null :
                                    <View style={[styles.centerView, {
                                        minWidth: Display.w1(40),
                                        marginLeft: Display.w1(5),
                                        borderWidth: 1,
                                        borderColor: "#ff6f00",
                                        borderRadius: 4,
                                        paddingLeft: 2,
                                        paddingRight: 2
                                    }]}>
                                        <TextView style={{
                                            fontSize: 10,
                                            color: "#ff6f00"
                                        }}>{data && data.typeCodeName ? data.typeCodeName : ""}</TextView>
                                    </View>
                            }
                        </View>
                        <View style={[styles.editLine, {
                            marginTop: Display.w1(9),
                            marginLeft: Display.w1(8),
                            marginRight: Display.w1(8)
                        }]}>
                            {
                                total !== null && total !== undefined ?
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{
                                            width: Display.w1(16),
                                            height: Display.w1(16),
                                            marginRight: Display.w1(5)
                                        }} source={require('./img/icon/attendNum.png')}/>
                                        <TextView style={{fontSize: 12, color: '#a0a0a0'}}>{total}</TextView>
                                    </View>
                                    :
                                    <View>
                                        {
                                            distance ?
                                                <View style={[styles.line, styles.middle]}>
                                                    <Image style={{
                                                        width: Display.w1(14),
                                                        height: Display.w1(14),
                                                        marginRight: Display.w1(8)
                                                    }} source={require('./img/icon/location.png')}/>
                                                    <TextView style={{
                                                        fontSize: 12,
                                                        color: '#a0a0a0'
                                                    }}>{distance}</TextView>
                                                </View>
                                                : null
                                        }
                                    </View>
                            }
                            <View style={styles.flex}/>
                            {
                                data && data.typeCode && data.typeCode != "inreward" ?
                                    <TouchableOpacity style={[styles.line, styles.middle, {height: "100%"}]}
                                                      onPress={press.onLogin(this.btnShare)}>
                                        <Image style={{
                                            width: Display.w1(15),
                                            height: Display.w1(15),
                                            tintColor: '#a0a0a0'
                                        }} source={require('./img/icon/share.png')}/>
                                        <TextView style={{
                                            fontSize: 10,
                                            color: '#a0a0a0',
                                            marginLeft: Display.w1(5)
                                        }}>分享</TextView>
                                    </TouchableOpacity> : null
                            }
                        </View>
                        <View style={{height: Display.w1(8)}}/>
                    </View>
                </ImageBackground>

            </TouchableOpacity>
        );
    }

}

export default MerchantDragonListItem;
