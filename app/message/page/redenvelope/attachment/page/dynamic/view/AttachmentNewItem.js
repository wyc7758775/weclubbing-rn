import React, {Component} from "react";
import PropTypes from "prop-types";
import NewsUtil from "../../../../../../../merchantNews/NewsUtil";
import {View} from "react-native";
import NewMerchant from "../../../../../../../merchantNews/newItem/view/NewMerchant";
import NewClerk from "../../../../../../../merchantNews/newItem/view/NewClerk";
import NewEvent from "../../../../../../../merchantNews/newItem/view/NewEvent";
import NewLive from "../../../../../../../merchantNews/newItem/view/NewLive";
import NewPlatformPush from "../../../../../../../merchantNews/newItem/view/NewPlatformPush";
import DefaultNewDeatil from "../../../../../../../merchantNews/newItem/view/DefaultNewDeatil";
import NewItemChildViewDeatil from "./childview/NewItemChildViewDeatil";

export default class AttachmentNewItem extends Component<{}> {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        data:null,
        bShowBuyButton:false,
        onPressShowMore:null,
        bInClerkPage:false,         //在名片中展示，操作按钮不用
        onPressTop:null,            //0取消置顶 1置顶
        onPressClerkShow:null,      //0取消 1展示
        permissionData:null,
        newKey: 0,
        code: '',
        scene:'',
        sceneDT:'',
        itemIndex: 0,
        selectedIndex: 0,
        selectedCallback: null,
    };

    props : {
        data:any,
        bShowBuyButton:PropTypes.bool,
        onPressShowMore:PropTypes.func,
        bInClerkPage:PropTypes.bool,
        onPressTop:PropTypes.func,
        onPressClerkShow:PropTypes.func,
        permissionData:PropTypes.func,
        newKey: PropTypes.number,
        code:PropTypes.string,
        scene:PropTypes.string,
        sceneDT:PropTypes.string,
        itemIndex: PropTypes.number,
        selectedIndex: PropTypes.number,
        selectedCallback: PropTypes.func,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
    }

    //更多弹框是否开启
    IsShowMorePop = () => {
        if (this.itemRef && this.itemRef.IsShowMorePop) {
            return this.itemRef.IsShowMorePop();
        }
        return false;
    }

    closeMorePop = () => {
        if (this.itemRef && this.itemRef.closeMorePop) {
            return this.itemRef.closeMorePop();
        }
    }

    onPressItem = (params) => {
        let lastData = Object.assign(this.props.data,{scene:this.props.scene,sceneDT:this.props.sceneDT});
        NewsUtil.newsItemOpenView(lastData, params, this.props.permissionData);
    }

    render() {
        const { itemIndex, selectedIndex, selectedCallback } = this.props;
        var data = this.props.data;
        if (!data) {
            return null;
        }
        var newItem = <View/>;
        if (data.action) {
            if (data.action == 'merchant') {
                let itemHeightData = NewsUtil.merchantNewItemHeight(data);
                newItem = <NewMerchant data={data} itemHeightData={itemHeightData} ref={(ref) => {this.itemRef = ref; }} onPressShowMore={this.props.onPressShowMore} onPress={this.onPressItem} permissionData={this.props.permissionData}/>
            }else if (data.action == 'clerk' || data.action == 'clerkHot' || data.action == 'clerkNew') {
                newItem = <NewClerk data={data} onPress={this.onPressItem} permissionData={this.props.permissionData}/>
            }else if (data.action == 'event') {
                let itemHeightData = NewsUtil.eventNewItemHeight(data);
                newItem = <NewEvent data={data} itemHeightData={itemHeightData} ref={(ref) => {this.itemRef = ref; }} onPressShowMore={this.props.onPressShowMore} onPress={this.onPressItem} permissionData={this.props.permissionData}/>
            }else if (data.action == 'live') {
                newItem = <NewLive data={data} onPress={this.onPressItem} permissionData={this.props.permissionData}/>
            }else if (data.action == 'h5' || data.action == 'news') {
                let itemHeightData = NewsUtil.platformNewItemHeight(data);
                newItem = <NewPlatformPush data={data} itemHeightData={itemHeightData} onPress={this.onPressItem} permissionData={this.props.permissionData}/>
            }else {
                let itemHeightData = NewsUtil.defaultNewItemHeight(data);
                newItem =
                    <NewItemChildViewDeatil
                        data={data} bShowBuyButton={this.props.bShowBuyButton}
                        itemHeightData={itemHeightData}
                        ref={(ref) => {
                            this.itemRef = ref;
                        }}
                        permissionData={this.props.permissionData}
                        newKey={this.props.newKey}
                        onPressShowMore={this.props.onPressShowMore}
                        onPressTop={this.props.onPressTop}
                        onPressClerkShow={this.props.onPressClerkShow}
                        onPress={this.onPressItem}
                        bInClerkPage={this.props.bInClerkPage}
                        itemIndex={itemIndex}
                        selectedIndex={selectedIndex}
                        selectedCallback={selectedCallback}
                    />
            }
        }else {
            let itemHeightData = NewsUtil.defaultNewItemHeight(data);
            newItem =
                <NewItemChildViewDeatil
                    data={data}
                    bShowBuyButton={this.props.bShowBuyButton}
                    itemHeightData={itemHeightData}
                    ref={(ref) => {
                        this.itemRef = ref;
                    }}
                    permissionData={this.props.permissionData}
                    newKey={this.props.newKey}
                    onPressShowMore={this.props.onPressShowMore}
                    onPressTop={this.props.onPressTop}
                    onPressClerkShow={this.props.onPressClerkShow}
                    onPress={this.onPressItem}
                    bInClerkPage={this.props.bInClerkPage}
                    itemIndex={itemIndex}
                    selectedIndex={selectedIndex}
                    selectedCallback={selectedCallback}
                />
        }
        return newItem;
    }

}
