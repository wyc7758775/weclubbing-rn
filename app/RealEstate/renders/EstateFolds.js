import React, { PureComponent } from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor, screenW, mainWidth} from "../styles/comStyle"
import Display from "../../core/Display"
import CTitle from "../component/CTitle"
import FolderListItemFile from "../../folder/FolderListItemFile"
import api from "../../core/api"
import NavView from "../../core/NavView";

export default class EstateFolds extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            foldList: []
        }
    }
    static defaultProps = {
        name: '名称',
        merchantCode: null
    }

    componentDidMount() {
        this.apiGetFoldList()
    }

    props: {
        name: PropTypes.string,
        subName: PropTypes.string,
        onRouter: () => void,
        merchantCode: PropTypes.string
    }

    render() {
        const { foldList } = this.state
            return (
                <View style={[comStyle.flexRowCenter, comStyle.card]}>
                    { foldList.length !== 0? this.titleView(): null }
                    { foldList.length !== 0? this.renderContentView(): null }
                </View>
            )
    }
    titleView = () => {
        return (
            <React.Fragment>
                <CTitle name={'楼市资料'} onRouter={this.navMorFolderIndex} subName={'更多资料'}/>
            </React.Fragment>
        )
    }
    renderContentView = () => {
        const { foldList } = this.state
        return (
            <View style={[comStyle.flexRow, comStyle.card]}>
                {
                    foldList.map((item, index) => {
                        return this.renderItemView(item)
                    })
                }
            </View>
        )
    }
    renderItemView = (item) => {
        return (
            <View key={"File" + item.id} style={styles.renderItemBox}>
                <FolderListItemFile
                    isNameOfTwoLine={false}
                    data={item}
                    onPress={this.openDetail}
                    selector={this.selector}
                    onLongPress={this.oLongPress}/>
            </View>
        )
    }
    // api
    apiGetFoldList = () => {
        const { merchantCode } = this.props
        let params = {
            index: 1,
            limit: 3,
            merchantCode: merchantCode
        }
        api.getFolderAppDir(params, (status, resultCode, message, data) => {
            console.log('资料库列表：', data)
            this.setState({
                foldList: data
            })

        }, (status, resultCode, message, data) => {
        })
    }
    // data active
    navMorFolderIndex = () => {
        const { merchantCode } = this.props
        this.openView('FolderIndex', {code: merchantCode})
    }
    openDetail = (data) => {
        if (data && data.url) {
            switch (data.typeId) {
                case "1": // 视频类型
                    this.openView('PlayVideoView', {source:{uri:data.url}, titleStr:data.title});
                    break
                case "2": // 图片类型
                    this.openView("MediaPageView",{list:[data.url], index:0});
                    break;
                case "3": // 文档类型
                    if (data.url.startsWith("https")) {
                        this.openView("HtmlContent",{content:{title:data.title,url:"https://vip.ow365.cn/?i=20952&ssl=1&furl=" + data.url}})
                    } else {
                        this.openView("HtmlContent",{content:{title:data.title,url:"http://vip.ow365.cn/?i=20952&furl=" + data.url}})
                    }
                    break;
                case "4": // 音乐类型
                    this.openView("HtmlContent",{content:{title:data.title,url:data.url}})
                    break
                case "5": // 3d类型
                    if (data.url) {
                        this.openView("HtmlContent",{content:{title:data.title,url:data.url}})
                    } else {
                        if (data && data.address && data.lng && data.lat) {
                            let address=data.address.replace(/\s/g,"")
                            let lng=parseFloat(data.lng)
                            let lat=parseFloat(data.lat)
                            this.openView("LocationFullScreen",{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}})
                        }
                    }
                    break
                default:
                    this.openView("HtmlContent",{content:{title:data.title,url:data.url}})
                    break
            }

        } else if (data&&data.url==null) {
            if (data.typeId=="5") {
                if (data && data.address && data.lng && data.lat) {
                    let address = data.address.replace(/\s/g,"")
                    let lng = parseFloat(data.lng)
                    let lat = parseFloat(data.lat)
                    this.openView("LocationFullScreen",{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}})
                }
            }
        }
    }

}

const styles = StyleSheet.create({
    nameFont: {
        fontSize: 12,
        color: defaultFontColor,
        marginTop: Display.w1(16),
        marginBottom: Display.w1(4)
    },
    renderItemBox: {
        width:((mainWidth/3 - Display.w1(15))),
        marginRight: Display.w1(15),
        // marginBottom: Display.w1(20)
    }
})
