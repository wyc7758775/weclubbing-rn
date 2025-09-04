import NavView
    from "../../../../core/NavView";
import {
    DeviceEventEmitter,
    FlatList,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../../core/api";
import Toast from "react-native-root-toast";
import util from "../../../../core/util";
import React from "react";
import MerchantClertNoteItem from "../../../../card/MerchantClertNoteItem";
import Display from "../../../../core/Display";
import Divider from "../../../../component/Divider";
import TitleBar from "../../../../component/TitleBar";
import styles from "../../../../core/styles";
import TextView from "../../../../component/TextView";
import WordLimitTextArea from "../../../../component/WordLimitTextArea";
import MultiView from "../../../../component/multiview";
import constant from "../../../../core/constant";

export default class RedEnvelopePromptTemplate extends NavView {

    constructor(props) {
        super(props);

        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId) {
            this.clerkId = this.props.navigation.state.params.clerkId;
        }

        this.callback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.callback) {
            this.callback = this.props.navigation.state.params.callback;
        }

        this.currentSign = null
        this.newContent = ''
        this.isChangedSign = false

        this.state = {
            status: "content",
            list: [],
            isRefreshing: false,
        };

    }

    componentDidMount() {
        this.load();
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkNoteAdd', this.refresh);
    }
    componentWillUnmount() {
        this.refreshListener.remove();
    }

    refresh = (e) => {
        this.load();
    }

    load = () => {
        this.setState({ status: "loading" });
        api.clerk_template_list_mine(this.clerkListSuccess, this.clerkListError);
    };

    clerkListSuccess = (status, resultCode, message, data) => {
        if (data) {
            data.forEach(element => {
                element.isChange = false
            });
            this.setState({ list: data, status: "content", isRefreshing: false })
        } else {
            this.setState({ status: "content", isRefreshing: false })
        }
    }

    clerkListError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show("获取不到数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    saveSign = () => {
        if (this.newContent.trim() === '') {
            Toast.show('新增模版内容为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }
        const params = {
            content: this.newContent,
            clerkId: this.clerkId,
            title: '名片留言'
        }

        api.clerk_template_add(params, () => {
            Toast.show("保存成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            this.load()
        })
    }

    select = () => {
        if (this.callback) {
            const ulitSignContent = this.currentSign || this.newContent
            if (!this.currentSign) {
                this.saveSign()
            }
            this.callback(ulitSignContent)
            this.exitView()
        }
    }
    editNote = (data) => {
        this.openView("MerchantClertNoteNew", { data: data });
    }

    deleteNote = (data) => {
        if (data) {
            this.editData = data;
            util.AlertDialog("提示", "是否删除该留言模板", this.delComfirm);
        }
    }

    handleCurrentSign = (data) => {
        this.currentSign = data
        this.isChangedSign = true
        this.listDataIsChange(data)
    }
    listDataIsChange = (currentSign) => {
        let tempList = []
        this.state.list.map((item) => {
            item.isChange = false
            if (item.id === currentSign.id) {
                item.isChange = true
            }
            tempList.push(item)
        })
        this.setState({
            list: tempList
        })
    }

    delComfirm = () => {
        this.setState({ status: "loading" });
        api.clerk_template_del(this.editData.id, () => {
            this.setState({ status: "content" })
            this.load()
            Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }, () => {
            this.setState({ status: "content" })
            Toast.show("删除失败", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        })
    }

    _keyExtractor = (item, index) => {
        return "note" + item.id + "index" + index;
    }

    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <React.Fragment>
                    <MerchantClertNoteItem handleChange={this.handleCurrentSign} key={'a' + item.id} del={this.deleteNote} edit={this.editNote} data={item} />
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
        const title = "模板选择"
        return (
            <TitleBar leftView={this.getBackView()} titleView={title} />
        )
    }

    contentTitleView = () => {
        return (
            <React.Fragment>
                <View style={[styles.line, styles.between, { marginBottom: Display.w1(12) }]}>
                    <TextView style={[curStyles.titleFont]}>提示语</TextView>
                    <TouchableOpacity onPress={this.saveSign}>
                        <TextView style={curStyles.subNameFont}>存入模版</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{height: Display.w1(67)}}>
                    <WordLimitTextArea
                        isFocused={this.state.isFocused}
                        backgroundColor={'#fff'}
                        maxLength={30}
                        borderWidth={0}
                        placeholderString={"输入提示语"}
                        onPressChangeText={(text) => {
                            this.newContent = text
                        }}
                    />
                </View>
                <Divider margin={Display.w1(11)} backgroundColor={"#F1F2F5"} height={1} />
                <TextView style={[curStyles.titleFont, {marginBottom: Display.w1(12), marginTop: Display.w1(9) }]}>
                    模版选择
                </TextView>
            </React.Fragment>
        )
    }

    contentView = () => {
        return (
            <View style={[curStyles.contentBox, styles.container]}>
                {this.contentTitleView()}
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
                        <View style={[styles.line, styles.middle, styles.center, { width: constant.WINDOW.width }]}>
                            <View style={{ marginTop: Display.w1(99) }}>
                                <TextView style={[styles.fontNomal16]}>暂无留言模板，赶紧添加一个吧！</TextView>
                            </View>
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
            </View>
        );
    }

    buttonView = () => {
        return (
            <View style={[styles.line, styles.centerView, curStyles.touchWrap]}>
                <TouchableOpacity style={[curStyles.touchBtn, styles.centerView]} onPress={this.select}>
                    <TextView style={curStyles.btnFont}>
                        确定签名内容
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
    };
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
        fontSize: util.displayFontSize(17),
        color: '#27292B',
        fontWeight: '500'
    },
    subNameFont: {
        fontSize: 14,
        color: global_mainColor.mainColor,
        fontWeight: '500'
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
    }
})
