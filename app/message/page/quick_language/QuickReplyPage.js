import NavView from "../../../core/NavView";
import {
    DeviceEventEmitter,
    FlatList,
    Platform,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import signApi from "../../../pages/mainClerk/api/signApi";
import {
    addSignContext,
    getTemplateSignContextList
} from "../../../card/detail/apis";
import {getTitleOfShare} from "../../../pages/mainClerk/pages/detail/assets/utils";
import Toast from "react-native-root-toast";
import util from "../../../core/util";
import api from "../../../core/api";
import React from "react";
import MerchantClertNoteItem from "../../../card/MerchantClertNoteItem";
import Display from "../../../core/Display";
import Divider from "../../../component/Divider";
import TitleBar from "../../../component/TitleBar";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import WordLimitTextArea from "../../../component/WordLimitTextArea";
import MultiView from "../../../component/multiview";
import {
    getQuickMsgList,
    postQuickMsgDelete,
    postQuickMsgInsert
} from '../../service'
import QuickReplyItem from "./QuickReplyItem";
import NomalEmpty from "../../../empty/NomalEmpty";
import AlertPopupBox
    from "../../../component/AlertPopupBox";
import liveApi
    from "../../../liveplay/service";

export default class QuickReplyPage extends NavView {

    constructor(props) {
        super(props)
        const navRouter = this.props.navigation.state.params
        this.sendCallback = navRouter && navRouter.sendCallback;

        this.currentSign = null
        this.itemData = null;
        this.alertData = null;

        this.state = {
            status: "content",
            list: [],
            newContent: '',
            isRefreshing: false,
            isChangeSign: false,
            currentTabIndex: 0, // 当前tab的所引致
            ingTempId: ''
        }
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    refresh = () => {
        this.load();
    }

    load = () => {
        this.setState({
            status: 'loading'
        })
        this.apiGetTempListByClerkId()
    }

    //  获取模版列表
    apiGetTempListByClerkId = async () => {
        try {
            if(api.d.user && api.d.user.id){
                const _result = await getQuickMsgList({ userId: api.d.user.id })
                let data = [..._result]
                data.forEach(element => {
                    element.isChange = false
                })
                this.setState({
                    list: data
                })
                return Promise.resolve()
            }
        } catch (e) {
            console.warn(e)
            return Promise.reject()
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }


    // 添加快捷短语
    addQuickPhrases = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'AddQuickReplyPage', options:{
                successfulCallback:(data)=>{
                    this.load();
                },
            }});
    }

    deleteNote = (data) => {
        if (data) {
            this.itemData = data;
            // util.AlertDialog("提示", "是否删除该模板", this.delComfirm);
            this.alertData = {
                title:'提示',
                sureText:'删除',
                cancelText:'取消',
                type:'del',
                justifyContent: 'center',
                alignItems: 'center',
                content:"是否删除该短语？",
            }
            this.setState({showAlert:true});
        }
    }

    delComfirm = async () => {
        try {
            if(this.itemData  && this.itemData.id){
                this.setState({ status: "loading" })
                const _result = await postQuickMsgDelete({ id: this.itemData.id })
                Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                this.setState({
                    status: 'content'
                })
                this.load();
                return Promise.resolve()
            }
        } catch (e) {
            console.warn(e)
            return Promise.reject()
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    sendaMsg = (data) => {
        if (data && data.content) {
            this.itemData = data;
            this.alertData = {
                title:'确定发送内容',
                sureText:'确定',
                cancelText:'取消',
                type:'send',
                justifyContent: 'center',
                alignItems: 'center',
                content:data.content,
            }
            this.setState({showAlert:true});
        }
    }

    sendComfirm = () => {
        if(this.sendCallback && this.itemData && this.itemData.content) {
            this.sendCallback(this.itemData.content);
            this.exitView();
        }
    }

    alertOnPressSure = () => {
        if (this.alertData && this.alertData.type){
            if (this.alertData.type == 'del'){
                this.delComfirm();
            }else if (this.alertData.type == 'send'){
                this.sendComfirm();
            }
        }
        this.setState({showAlert:false});
    }

    _keyExtractor = (item, index) => {
        return "note" + item.id + "index" + index;
    }

    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <React.Fragment>
                    <QuickReplyItem ingTempId={this.state.ingTempId} key={'a' + item.id} del={this.deleteNote} send={this.sendaMsg} data={item} />
                    <View style={{ marginLeft: Display.w(40), marginRight: Display.w(40) }}>
                        <Divider backgroundColor={"#ffffff"} key={'d' + item.id} height={Display.w1(10)} />
                    </View>
                </React.Fragment>
            )
        }
    }

    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }
        this.load();
    }

    titleView = () => {
        const title = "快捷短语"
        return (
            <TitleBar leftView={this.getBackView()} titleView={title} />
        )
    }

    contentView = () => {
        return (
            <View style={[curStyles.contentBox, styles.container]}>
                <React.Fragment>
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={[curStyles.titleFont, { fontSize: 14, color: '#27292B', fontWeight:'700', marginBottom: Display.w1(12), marginTop: Display.w1(9) }]}>
                            快捷短语
                        </TextView>
                    </View >
                </React.Fragment >
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        )
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <View style={[styles.centerView, { width: '100%' }]}>
                            {
                                this.state.list.length == 0 && this.state.status == 'content' ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }
                        </View>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    scrollEventThrottle={50}
                >
                </FlatList>
                <AlertPopupBox alertData={this.alertData} showAlert={this.state.showAlert} onPressSure={this.alertOnPressSure} onPressCancel={()=>{ this.setState({showAlert:false}); }} cancelView={()=>{ this.setState({showAlert:false}); }}/>
            </View>
        );
    }

    buttonView = () => {
        const { isChangeSign } = this.state
        return (
            <View style={[styles.line, styles.centerView, curStyles.touchWrap]}>
                <TouchableOpacity style={[curStyles.touchBtn, styles.centerView]} onPress={this.addQuickPhrases}>
                    <TextView style={[curStyles.btnFont]}>
                        添加快捷短语
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }

    render = () => {
        return (
            <View style={[styles.container, { backgroundColor: global_mainColor.backgroundColor }]}>
                {this.titleView()}
                {this.contentView()}
                {this.buttonView()}
            </View>
        );
    }
}

const curStyles = StyleSheet.create({
    contentBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(25),
        marginLeft: Display.w1(9),
        marginRight: Display.w1(9),
        borderRadius: Display.w1(12),
        backgroundColor: '#fff',
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(12)
    },
    titleFont: {
        fontSize: util.displayFontSize(14),
        color: '#27292B',
        fontWeight: '900'
    },
    subNameFont: {
        fontSize: 12, color: global_mainColor.mainColor
    },
    touchWrap: {
        marginBottom: Display.w1(48)
    },
    touchBtn: {
        width: Display.w1(351),
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        backgroundColor: global_mainColor.mainColor
    },
    btnFont: {
        fontSize: util.displayFontSize(15),
        color: '#fff'
    },
    tabBox: {
        flex: 1
    }
})
