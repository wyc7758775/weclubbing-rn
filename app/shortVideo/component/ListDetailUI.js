import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import {Image, PanResponder, TouchableOpacity,Platform, View} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import press from "../../core/press";
import api from "../../core/api";
import ListMerchantHead from "./ListMerchantHead";
import ListProductItem from "./ListProductItem";
import TextView from "../../component/TextView";
import ShortVideoUtil from "../ShortVideoUtil";
import ShareModule from "../../component/shareModule";
import ModelAlert from "../../component/ModelAlert";
import Toast from "react-native-root-toast";
import ListMorePop from "./ListMorePop";
import ShoppingCartEnterIcon from "../../shoppingcart/ShoppingCartEnterIcon";
import {connect} from "react-redux";
import constant from "../../core/constant";

class ListDetailUI extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            shareShowPop:false,
        }
    }

    static defaultProps = {
        data: null,
        exitView: null,
        shortVideoHome: null,
        eventDetail: null,
        deleteOnPress: null,
        editOnPress: null,
        child: null,
        titleBar:null,
        uiType: 'C',
        listType: 'first',
    };

    props: {
        data: any,
        exitView: PropTypes.func,
        shortVideoHome: PropTypes.func,
        eventDetail: PropTypes.func,
        deleteOnPress: PropTypes.func,
        editOnPress: PropTypes.func,
        child: any,
        titleBar: any,
        uiType: PropTypes.string,
        listType: PropTypes.string,
    };
    componentWillMount(): void {
        this.initListener();
    }

    //把点击事件全部改成监听，处理华为手机手势冲突问题
    initListener =()=>{

        //主页按钮点击
        this._panResponderMainHome = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                if(this.props.shortVideoHome){
                    this.props.shortVideoHome(this.props.data);
                }
            }
        });

        //商品按钮点击
        this._panResponderProduct = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                if(this.props.eventDetail){
                    this.props.eventDetail(this.props.data);
                }
            }
        });


        //退出按钮监听
        this._panResponderExit = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                if(this.props.exitView){
                    this.props.exitView();
                }
            }
        });

        //编辑按钮监听
        this._panResponderEdit = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.btnEdit()
            }
        });

        //删除按钮监听
        this._panResponderDelete = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.btnDelete();
            }
        });

        //分享按钮监听
        this._panResponderShare = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.shareNews();
            }
        });

        //更多按钮监听
        this._panResponderMore = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.btnMore();
            }
        });
    }


    btnMore = () => {
        if (this.morePopRef) {
            this.morePopRef.show();
        }
    }

    btnDelete = () => {
        if (this.alertRef) {
            const {data} = this.props;
            this.alertRef.show({description: '删除选中的该视频？', sureText: '确定', onPressSure:()=>{ this.props.deleteOnPress(data); }});
        }
    }

    btnEdit = () => {
        if (this.props.data) {
            this.props.editOnPress && this.props.editOnPress(this.props.data);
        }
    }

    shareNews = () =>{
        if (!this.state.shareShowPop) {
            if (this.props.data && this.props.data.status !== 1) {
                Toast.show('此视频未审核通过，无法分享', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }
        this.setState({shareShowPop:!this.state.shareShowPop});
    };

    //C端UI布局
    renderTypeC = ()=> {
        const {data} = this.props;
        if (!data) {
            return null;
        }
        let eventData = data.orderEvent;
        eventData.fileJson = eventData.image;
        eventData.maxPrice = eventData.minPrice;
        let product = {};
        product.typeCode = data.orderEvent.typeCode;
        eventData.product = product;
        eventData.typeCode = data.orderEvent.typeCode;
        if(!eventData.merchant){
           let merchant = {};
            merchant.name = data.merchantName;
            merchant.bgUrls = [data.merchantHeadImg];
            eventData.merchant = merchant;
        }
        if(!eventData.title){
            eventData.title = data.description;
        }
        const {title, videoImg, videoUrl} = ShortVideoUtil.getDataFormJson(data);
        return (
            <View style={{height: '100%', width: '100%'}}>
                {this.props.child}
                <View style={[
                    styles.line,
                    styles.middle,
                    {
                        marginTop: Display.w1(56),
                        width: '100%',
                        paddingHorizontal: Display.w1(12),
                    }]}>
                    <ListMerchantHead data={data}></ListMerchantHead>
                    <View style={[
                        styles.line,
                        styles.right,
                        styles.flex
                    ]}>
                        {
                            this.props.listType && this.props.listType != 'second' ?
                                <View style={[{
                                    marginLeft: Display.w1(23)
                                }]} {...this._panResponderMainHome.panHandlers}>
                                    <Image style={{
                                        width: Display.w1(40),
                                        height: Display.w1(40)
                                    }} source={require("../img/enterprise.png")}></Image>
                                </View>:null
                        }

                        <View {...this._panResponderExit.panHandlers} style={[{marginLeft: Display.w1(23)}]}>
                            <Image style={{
                                width: Display.w1(40),
                                height: Display.w1(40)
                            }} source={require("../img/close.png")}></Image>
                        </View>
                    </View>

                </View>

                <View {...this._panResponderMore.panHandlers} style={[styles.absolute, {
                    bottom:  Platform.OS === 'ios' ? Display.w1(273) : Display.w1(173),
                    right: Display.w1(12)
                }]} >
                    <Image style={{
                        width: Display.w1(40),
                        height: Display.w1(40)
                    }} source={require("../img/more.png")}></Image>
                </View>

                <View {...this._panResponderShare.panHandlers} style={[styles.absolute, {
                    bottom: Platform.OS === 'ios' ? Display.w1(199) : Display.w1(99),
                    right: Display.w1(12)
                }]}>
                    <Image style={{
                        width: Display.w1(40),
                        height: Display.w1(40)
                    }} source={require("../img/share.png")}></Image>
                </View>
                <View style={[styles.absolute, {
                    bottom: Display.w1(24),
                    width: '100%',
                    paddingHorizontal: Display.w1(12),
                }]}>
                    <View {...this._panResponderProduct.panHandlers}>
                        <ListProductItem data={data}></ListProductItem>
                    </View>
                    {
                        title ?
                            <React.Fragment>
                                <View style={{height:Display.w1(16)}}/>
                                <TextView style={{fontSize:17, color:'#fff'}}>{title}</TextView>
                            </React.Fragment>
                            :null
                    }
                </View>
                <ListMorePop data={data}
                             ref={(ref)=>{
                                 this.morePopRef = ref;
                             }}
                />
                {/*{*/}
                {/*    this.state.shareShowPop && data ?*/}
                {/*        <ShareModule*/}
                {/*            type={'dynamic'}*/}
                {/*            goBackKey={'MerchantNewDetail'}*/}
                {/*            data={data}*/}
                {/*            titleString={title}*/}
                {/*            descriptionString={title}*/}
                {/*            imgUrl={videoImg}*/}
                {/*            isShow={true}*/}
                {/*            bottomArray={['微信', '朋友圈', '链接']}*/}
                {/*            extraData={{*/}
                {/*                merchantCode: data ? data.merchantCode : null,*/}
                {/*                codeString: api.d.user ? api.d.user.merchantCode : null,*/}
                {/*                userId: api.d.user ? api.d.user.id : null,*/}
                {/*                shareFileUrls: [videoUrl],*/}
                {/*                headimg:data ? data.merchantHeadImg : null,*/}
                {/*                name:data ? data.merchantName : null,*/}
                {/*            }}*/}
                {/*            merchantCode={this.state.merchantData ? this.state.merchantData.code : null}*/}
                {/*            userId={api.d.user ? api.d.user.id : null}*/}
                {/*            cancle={() => this.setState({shareShowPop: false})}/>*/}
                {/*        :*/}
                {/*        null*/}
                {/*}*/}

                {
                    this.state.shareShowPop && data ?
                        <ShareModule
                            titleString={eventData.name ? eventData.name : data.title}
                            descriptionString={data.description}
                            imgUrl={videoImg}
                            isShow={true}
                            type={'shopProduct'}
                            data={eventData}
                            bottomArray={['微信', '朋友圈', '链接']}
                            eventCode={eventData.code}
                            activityType={data.typeCode}
                            userId={api.d.user ? api.d.user.id : null}
                            merchantCode={data.merchantCode}
                            goBackKey={'MerchantProduct'}
                            cancle={() => this.setState({shareShowPop: false})}/>
                        :
                        null
                }

            </View>
        );
    }

    //B端UI布局
    renderTypeB = ()=> {
        const {data} = this.props;
        if (!data) {
            return null;
        }
        const {title} = ShortVideoUtil.getDataFormJson(data);
        const { CartCountReducer } = this.props;
        return (
            <View style={{height: '100%',  width:  constant.WINDOW.width}}>
                {this.props.titleBar}
                {this.props.child}
                <View style={[styles.absolute, {
                    bottom: Display.w1(24),
                    width:  constant.WINDOW.width,
                    paddingHorizontal: Display.w1(12),
                }]}>
                    <View>
                        <View style={[styles.absolute, {
                            bottom: 0,
                            right: Display.w1(12)
                        }]}>
                            <View style={[styles.centerView]}>
                                <ShoppingCartEnterIcon bIsShowRedBadge={false} paddingRight={0}
                                                       Image={<Image style={{width: Display.w1(40), height: Display.w1(40)}} source={require("../img/ShoppingCart.png")}/>}
                                />
                                <TextView style={{fontSize:15, color:'#fff', marginTop:Display.w1(8)}}>{CartCountReducer}</TextView>
                            </View>
                            <View style={[styles.centerView, {marginTop: Display.w1(20)}]}>
                                <Image style={{
                                    width: Display.w1(40),
                                    height: Display.w1(40)
                                }} source={require("../img/amount_pay.png")}></Image>
                                <TextView style={{fontSize:15, color:'#fff', marginTop:Display.w1(8)}}>{ShortVideoUtil.getPlayVolumeString(data.playVolume)}</TextView>
                            </View>
                            <View {...this._panResponderDelete.panHandlers} style={[styles.centerView, {marginTop: Display.w1(20)}]}>
                                <Image style={{
                                    width: Display.w1(40),
                                    height: Display.w1(40)
                                }} source={require("../img/delete.png")}></Image>
                                <TextView style={{fontSize:15, color:'#fff', marginTop:Display.w1(8)}}>删除</TextView>
                            </View>
                            {
                                data.status === -1 ?
                                    <View {...this._panResponderEdit.panHandlers} style={[styles.centerView, {marginTop: Display.w1(20)}]}>
                                        <Image style={{
                                            width: Display.w1(40),
                                            height: Display.w1(40)
                                        }} source={require("../img/edit.png")}></Image>
                                        <TextView style={{fontSize:15, color:'#fff', marginTop:Display.w1(8)}}>编辑</TextView>
                                    </View>
                                    :null
                            }
                        </View>
                        <View  {...this._panResponderProduct.panHandlers}>
                            <ListProductItem data={data}></ListProductItem>
                        </View>
                    </View>

                    {
                        title ?
                            <React.Fragment>
                                <View style={{height:Display.w1(16)}}/>
                                <TextView style={{fontSize:17, color:'#fff'}}>{title}</TextView>
                            </React.Fragment>
                            :null
                    }
                </View>
                {/*提示框*/}
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'温馨提示'}/>
            </View>
        );
    }

    render() {
        if (this.props.uiType == 'C') {
            return this.renderTypeC();
        }else {
            return this.renderTypeB();
        }
    }
}

const mapStateToProps = (state) => {
    const { CartCountReducer } = state
    return {
        CartCountReducer:CartCountReducer,
    }

}
export default connect(mapStateToProps)(ListDetailUI);