import NavView from "../../../../core/NavView";
import {
    LayoutAnimation,
    StyleSheet,
    View
} from "react-native";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import ImageCache from "../../../../component/ImageCache";
import api from "../../../../core/api";
import TextView from "../../../../component/TextView";
import TitleBar from "../../../../component/TitleBar";
import NewFlatList from "../../../../component/new-FlatList";
import React from "react";
import imApi from "../../../service";
import Toast from "react-native-root-toast";
import util from "../../../../core/util";
import imUtil from "../../../util/imUtil";
import MultiView from "../../../../component/multiview";

export default class redEnvelopeReceiveList extends NavView {

    constructor(props) {
        super(props)

        const { data } = this.props.navigation.state.params;

        this.redData = null;
        if (data) {
            this.redData = data;
        }

        this.state = {
            status:'content',
            receiveData:null,
            recordList: [],
            pageSize: 20,
            pageIndex: 1,
            refreshing: false,
            redData:this.redData,
            redStatusData:null,
        }
    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.getRedEnvelopeStatus();
        this.initApi()
    }

    getRedEnvelopeStatus =()=>{
        if (this.state.redData && this.state.redData.relationCode) {
            imApi.group_pay_income_status(this.state.redData.relationCode, api.d.user.id + '', this.getRedEnvelopeStatusSuccess, this.getRedEnvelopeStatusError);
        }
    }

    getRedEnvelopeStatusSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({redStatusData: data});
        }
    }

    getRedEnvelopeStatusError = (status, resultCode, message, data) => {

    }

    initApi = async () => {
        try {
            let relationCode = this.redData && this.redData.relationCode ? this.redData.relationCode : '';
            await imApi.group_pay_income_page({
                index: this.state.pageIndex,
                limit: this.state.pageSize,
                relationCode: relationCode,
            }, (status, resultCode, message, data) => {
                if (!data) {
                    throw '出错'
                    this.setState({status:'content'});
                }
                const currentRecordList = this.state.refreshing !== 1 ? data.list : [...this.state.recordList, ...data.list]
                this.setState({
                    receiveData:data,
                    recordList: currentRecordList,
                    refreshing: 0,
                    status:'content'
                });
            }, (status, resultCode, message, data) => {
                this.setState({status:'content'});
            })

        } catch (e) {
            console.log(e)
            this.setState({
                refreshing: 0,
                status:'content'
            })
        }
    }


    _onRefresh = () => {
        this.setState({
            pageIndex: 0,
            refreshing: false,
        }, () => {
            this.initApi()
        })
    }
    _onEndReached = () => {
        const { pageIndex } = this.state

        this.setState({
            pageIndex: pageIndex + 1,
            refreshing: 1
        }, () => {
            this.initApi()
        })
    }

    itemView = ({ item, index }) => {
        let toUserName = item && item.toUserName ? item.toUserName : '';
        let toUserheadImg = item && item.toUserheadImg ? item.toUserheadImg : '';
        let amount = util.fen2yuan(item.amount);
        let modifiedTime =  item && item.modifiedTime ? imUtil.formatDate(item.modifiedTime) : '';
        return (
            <View style={[styles.centerView, styles.flex, {height: Display.w1(67), marginLeft: Display.w1(12), marginRight: Display.w1(12), paddingLeft: Display.w1(12), paddingRight: Display.w1(12),backgroundColor:'#fff'}]} key={index + ''}>
                <View style={[styles.line, {height: Display.w1(40)}]}>
                    <ImageCache
                        width={Display.w1(40)}
                        height={Display.w1(40)}
                        borderRadius={Display.w1(8)}
                        source={api.toSource(toUserheadImg)}
                    />
                    <View style={[{marginLeft: 8}]}>
                        <TextView numberOfLines={1} style={[{ fontSize: 15, color: '#27292B' , top:4 , maxWidth: Display.w1(230)}]}>
                            {toUserName}
                        </TextView>
                        <View style={[styles.flex]}/>
                        <TextView style={[{ fontSize: 10, color: '#858C96', bottom:2 }]}>
                            {modifiedTime}
                        </TextView>
                    </View>
                    <View style={[styles.flex]}/>
                    <TextView style={[{ fontSize: 15, color: '#27292B' , top:4 }]}>
                        {amount+'元'}
                    </TextView>
                </View>
            </View>
        )
    }

    listHeader = () => {
        const { redData, receiveData, redStatusData, recordList } = this.state;
        if (!redData || !receiveData) {
            return null;
        }
        let theyTookAmount = 0.00;
        let userName = redData && redData.userName ? redData.userName : '';
        let headimg = redData && redData.headimg ? redData.headimg : '';
        let contentText = redData && redData.contentText ? redData.contentText : '';
        let amount = receiveData && receiveData.extend && receiveData.extend.amount ? util.fen2yuan(receiveData.extend.amount) : '';
        let numReceived = receiveData && receiveData.extend && receiveData.extend.numReceived ? receiveData.extend.numReceived : '0';
        let num = receiveData && receiveData.extend && receiveData.extend.num ? receiveData.extend.num : '';
        let amountReceived = receiveData && receiveData.extend && receiveData.extend.amountReceived ? util.fen2yuan(receiveData.extend.amountReceived) : '0';
        let redStatus =  redData && redData.redStatus ? redData.redStatus : -1;
        theyTookAmount =  redStatusData && redStatusData.data && redStatusData.data.amount ? util.fen2yuan(redStatusData.data.amount) : '';
        let redText = userName+' 的红包';
        if (redStatus == 2 && !redData.whetherStatus) {
            redText = '已领取 '+userName+' 的红包';
        }
        if ((redStatus == 2 || redStatus == 3) && redData.whetherStatus) {
            redText = '来自 ' + userName+ ' 的红包';
        }
        let receiveStatus = 1;
        let didReceiveText = '未领取';
        let isReceive = true;
        if (redStatusData && redStatusData.status) {
            receiveStatus = redStatusData.status;
            if (receiveStatus == 1) {
                didReceiveText = '未领取';
            }else if (receiveStatus == 2) {
                // 2=已领取, 没有data已被领完
                if (redStatusData.data && redStatusData.data.amount) {
                    didReceiveText = '已领取';
                }else {
                    didReceiveText = '红包已被领完';
                    isReceive = false;
                }
            }else if (receiveStatus == 3) {
                didReceiveText = '红包已过期';
                isReceive = false;
            }
        }

        let isOwner = false;
        if (redData && redData.from && api.d.user && api.d.user.id && redData.from == api.d.user.id) {
            isOwner = true;
        }

        let receivedText = '已领取'+numReceived+'/'+num + '个';
        let receivedAmountText = '共'+amountReceived+'/'+amount+'元';
        let showAmountText = true;
        if (parseInt(num) > 0 && parseInt(numReceived) > 0 && parseInt(num) == parseInt(numReceived)) {
            showAmountText = false;
            let timeText = '';
            let receivedTimeText = '';
            if (receiveData && receiveData.extend && receiveData.extend.modifiedTime &&  receiveData.extend.createdTime) {
                let modifiedTime = parseInt(receiveData.extend.modifiedTime);
                let createdTime = parseInt(receiveData.extend.createdTime);
                let reductionTime = (modifiedTime - createdTime) / 1000;
                timeText = '秒';
                if (reductionTime > 60) {
                    reductionTime = reductionTime / 60;
                    timeText = '分钟';
                    if (reductionTime > 60) {
                        reductionTime = reductionTime / 60;
                        timeText = '小时';
                    }
                }
                receivedTimeText = parseInt(reductionTime) + timeText;
            }
            if (isOwner) {
                receivedText = num + '个红包共' +amount+'元，' + receivedTimeText +'被抢光';
            }else {
                receivedText = num + '个红包，' + receivedTimeText + '被抢光';
            }
        }

        return <View style={[styles.flex, {backgroundColor: '#F8F8F8'}]}>
            <View style={[{padding: Display.w1(12), backgroundColor: '#F8F8F8'}]}>
                <View style={[{height:Display.w1(isReceive ? 209 : 174), backgroundColor:'#fff', borderRadius: Display.w1(12)}]}>
                    <View style={[styles.middle, styles.line, {height:Display.w1(54),marginLeft: Display.w1(16),marginRight: Display.w1(16)}]}>
                        <ImageCache
                            width={Display.w1(30)}
                            height={Display.w1(30)}
                            borderRadius={Display.w1(15)}
                            source={api.toSource(headimg)}
                        />
                        <View style={{marginLeft: Display.w1(16),marginRight: Display.w1(16)}}>
                            <TextView numberOfLines={2} style={[{ fontSize: 15, color: '#27292B', lineHeight: 20}]}>
                                {redText}
                            </TextView>
                        </View>
                    </View>
                    {
                        isReceive ?
                            <View style={[styles.centerView, styles.flex, {height:Display.w1(90)}]}>
                                <View style={[styles.flex, styles.bottom, styles.line]}>
                                    <TextView style={[{ fontSize: 50, color: '#FF3954', fontWeight: '700' }]}>
                                        {theyTookAmount + ''}
                                    </TextView>
                                    <TextView style={[{ fontSize: 15, color: '#FF3954', fontWeight: '700', bottom: 12 }]}>
                                        {'元'}
                                    </TextView>
                                </View>
                            </View>
                            :
                            <View style={[styles.centerView, styles.flex, {height:Display.w1(72)}]}>
                                <TextView style={[{ fontSize: 15, color: '#27292B', fontWeight: '500' }]}>
                                    {contentText}
                                </TextView>
                            </View>
                    }
                    {
                        isReceive ?
                            <View style={[styles.centerView, styles.flex, { paddingLeft: Display.w1(42), paddingRight: Display.w1(42) }]}>
                                <TextView style={[{ fontSize: 14, color: '#27292B', fontWeight: '500', textAlign:'center', lineHeight: 21 }]}>
                                    {contentText}
                                </TextView>
                            </View>
                            :
                            <View style={[styles.centerView, styles.flex, { paddingLeft: Display.w1(42), paddingRight: Display.w1(42) }]}>
                                <TextView style={[{ fontSize: 15, color: '#858C96', fontWeight: '500' }]}>
                                    {didReceiveText}
                                </TextView>
                            </View>
                    }
                </View>
            </View>
            {
                isOwner || recordList.length > 0 ?
                    <View style={[styles.center, { height:Display.w1(40), paddingLeft: Display.w1(12), paddingRight: Display.w1(12)}]}>
                        <View style={[styles.flex, styles.line, styles.middle, { height:Display.w1(40), backgroundColor: '#fff', paddingLeft: Display.w1(12), paddingRight: Display.w1(12), borderTopRightRadius:  Display.w1(12), borderTopLeftRadius: Display.w1(12)}]}>
                            <TextView style={[{ fontSize: 12, color: '#858C96', fontWeight: '500'}]}>
                                {receivedText}
                            </TextView>
                            {
                                isOwner && showAmountText ?
                                    <TextView style={[{ fontSize: 12, color: '#858C96', fontWeight: '500', marginLeft: Display.w1(16)}]}>
                                        {receivedAmountText}
                                    </TextView> : null
                            }
                        </View>
                    </View> : null
            }
        </View>
    }

    titleBarView = () => {
        return <TitleBar
            leftView={this.getBackView()}
            titleView={'红包领取概况'}
        />
    }

    ContentView = () => {
        const { pageSize, refreshing, recordList } = this.state
        return (
            <NewFlatList
                FlatRef={scrollView => this.refClerk = scrollView}
                data={recordList}
                removeClippedSubviews={true}
                renderItem={this.itemView}
                pageSize={pageSize}
                refreshing={refreshing}
                isShowFooterInNoMore={recordList.length >= 20}
                ListHeaderComponent={this.listHeader}
                onRefresh={this._onRefresh}
                onEndReached={this._onEndReached}
                ListEmptyComponent={<View/>}
                keyExtractor={(item, index) => index + ''}
            />
        )
    }

    bottomView = () => {
        const { redData, receiveData, redStatusData } = this.state;
        let isOwner = false;
        if (redStatusData && redStatusData.status && redStatusData.status != 3 && redData && redData.from && api.d.user && api.d.user.id && redData.from == api.d.user.id) {
            isOwner = true;
        }
        let numReceived = receiveData && receiveData.extend && receiveData.extend.numReceived ? receiveData.extend.numReceived : '0';
        let num = receiveData && receiveData.extend && receiveData.extend.num ? receiveData.extend.num : '';
        if (parseInt(num) > 0 && parseInt(numReceived) > 0 && parseInt(num) == parseInt(numReceived)) {
            isOwner = false;
        }
        if (!isOwner) {
            return null;
        }
        return(
            <View style={[styles.centerView,{height:30}]}>
                <TextView style={[{ fontSize: 12, color: '#8f8f8f', fontWeight: '500', textAlign:'center' }]}>
                    {'未领取的红包，将于24小时后发起退款'}
                </TextView>
            </View>
        );
    }

    renderView = () => {

        return (
            <React.Fragment>
                <View style={[styles.container,{backgroundColor:'#F8F8F8'}]}>
                    {this.titleBarView()}
                    {this.ContentView()}
                    {this.bottomView()}
                </View>
            </React.Fragment>
        )
    }

    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}

const curStyles = StyleSheet.create({
    itemWrap: {
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(16),
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: '#F1F2F5',
        backgroundColor: '#fff'
    },
    itemBox: {
        width: Display.w1(296),
        marginLeft: Display.w1(12),
    },
    itemTouchBox: {
        paddingHorizontal: Display.w1(15),
        paddingVertical: Display.w1(3),
        borderRadius: Display.w1(4),
        backgroundColor: '#2E6DFF'
    },
    itemTouchFont: {
        fontSize: 13,
        color: '#fff'
    }
})
