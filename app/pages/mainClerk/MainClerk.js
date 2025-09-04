import * as _ from 'lodash'
import React from 'react'
import { DeviceEventEmitter, Dimensions, View } from 'react-native'
import { connect } from 'react-redux'
import ZSList from '../../component/ZSList'
import api from "../../core/api"
import Display from '../../core/Display'
import NavView from '../../core/NavView'
import storage from '../../core/storage'
import styles from "../../core/styles"
import util from "../../core/util"
import MerchantTypeConstant from "../../core/util/MerchantTypeConstant"
import MerchantTypePermission from "../../core/util/MerchantTypePermission"
import LiveListView from "../../huanxinim/IMMerchantCardItem"
import imUtil from "../../message/util/imUtil"
import MainClerkMessageMgr from "../../noticemessege/MainClerkMessageMgr"
import MessagePushServiceReceive from "../../noticemessege/MessagePushServiceReceive"
import FilterTabView from '../../pages/mainClerk/pages/list/FilterTabView'
import SreensView from '../../pages/mainClerk/pages/list/SreensView'
import SwitchNavigate from "../../switch/SwitchNavigate"
import service from './api/list'
import { SORT_COM, SORT_IDENTITY, SORT_STORE_TYPE, SORT_TYPE } from './assets/contants'
import clerkListControl from './control/clerkListControl'
import AnimationCollapse from './renders/AnimationCollapse'
import ClerkItemView from './renders/ClerkItemView'
import NoMineClerk from './renders/noMineClerk'



const screenW = Dimensions.get('window').width

class MainClerk extends NavView {
  constructor(props) {
    super(props)

    this.state = {
      isShowWrap: true,
      status: 'content',
      currentIndex: 0,
      list: [],
      oneselfCard: null,
      cardList: [], // 名片列表数据
      imageArr: [],
      staffCount: 0,
      merchantData: null,
      codeList: [],
      clerkApplyCount: MainClerkMessageMgr.getClerkApplyCount(),

      isSortStatus: false, // 排序显示状态
      coption: 0, // 排序显示状态
      comList: SORT_COM, // 综合排序
      typeList: SORT_TYPE, // 名片排序
      bosList: SORT_IDENTITY, // 身份排序
      companyTypeList: SORT_STORE_TYPE,
      comSortTile: "综合排序",
      tagCodeSortTile: "全部分类",
      clerkTypeOfMerchant: [], // 名片对应的商家类别
      typeTitle: "筛选",
      hashMap: [], // 管理分享窗口显示

      pageSize: 20,
      pageIndex: 0,
      tagCode: '', orderBy: 'attention', role: '', level: '', styleType: '',
      count: false,
      isShowContainer: false
    }

    this.自己从缓冲中拿用户数据 = null
    this.imageArr = []
    this.myTimer = null
    this.isSeleteClerkTypeing = false
  }

  componentDidMount() {
    try {
      this.merchantClerkAccept = DeviceEventEmitter.addListener('MerchantClerkAccept', this.initLoad)
      this.clerkApplyAgree = DeviceEventEmitter.addListener('clerkApplyAgree', this.initLoad)
      this.onLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess', this.onLoginSuccessLoad)
      this.localImageLoadComplete = DeviceEventEmitter.addListener('LocalImageLoadComplete', this.LoadLocalImageIm)
      this.MerchantClerkEdit = DeviceEventEmitter.addListener('MerchantClerkEdit', this.initLoad) // 名片编辑
      this.MerchantClerkEditContacts = DeviceEventEmitter.addListener('MerchantClerkEditContacts', this.initLoad)
      this.MerchantClerkDel = DeviceEventEmitter.addListener('MerchantClerkDel', this.initLoad)
      this.EnterPriseClerkDelete = DeviceEventEmitter.addListener('EnterPriseClerkDelete', this.initLoad)
      this.groupCreatedSuccessfully = DeviceEventEmitter.addListener('GroupCreatedSuccessfully', this.refreshcardInfo) // 解散群聊监听
      this.listenLogoutClean = DeviceEventEmitter.addListener('logoutClean', () => {
        IndexedDB.set('自己的企业名片', null)
        this.setState({
          oneselfCard: null, isShowWrap: false
        })
        this.zsLitRed && this.zsLitRed.setData([])
      })

      this.clerkApplyListener = DeviceEventEmitter.addListener('msgCenter_clerkApplyCount', (e) => {  // 监听是否有申请加入企业的人数
        if (e != null) {
          this.setState({ clerkApplyCount: e })
        }
      })
      this.getStorageData()
      this.initLoad('init')
      this.sessionload()
    } catch (e) {
    }
  }

  componentWillUnmount() {
    try {
      this.merchantClerkAccept && this.merchantClerkAccept.remove()
      this.clerkApplyAgree && this.clerkApplyAgree.remove()
      this.onLoginSuccess && this.onLoginSuccess.remove()
      this.localImageLoadComplete && this.localImageLoadComplete.remove()
      this.MerchantClerkEdit && this.MerchantClerkEdit.remove()
      this.MerchantClerkDel && this.MerchantClerkDel.remove()
      this.MerchantClerkEditContacts && this.MerchantClerkEditContacts.remove()
      this.EnterPriseClerkDelete && this.EnterPriseClerkDelete.remove()
      this.clerkApplyListener && this.clerkApplyListener.remove()
      this.groupCreatedSuccessfully && this.groupCreatedSuccessfully.remove()

      if (this.myTimer) {
        clearTimeout(this.myTimer)
        this.myTimer = null
      }
      this._navListener && this._navListener.remove()
    } catch (e) {
    }
  }

  onLoginSuccessLoad = () => {
    this.initLoad()
    this.sessionload()
  }

  LoadLocalImageIm = () => {
    imUtil.loadLocalImage((imageList) => {
      this.imageArr = imageList;
    });
  }

  sessionload = () => {
    this.LoadLocalImageIm();
    MessagePushServiceReceive.messageReq()
  }

  refreshcardInfo = () => {
    if (api.d.user) {
      this.sessionload()
      this.setState({ status: 'loading' })
      api.get_clerk_mine_info(api.d.user.merchantCode, this.getMineClerkInfoSuccess, () => {
        this.setState({ status: 'content' })
      }
      )
    }
  }

  getStorageData = async () => {
    try {
      // const storageCarList = await IndexedDB.get({key: '名片列表', pageIndex: 0})
      const mineClerk = await IndexedDB.get({ key: '自己的企业名片', callBackType: 'obj' })
      this.setState({
        oneselfCard: mineClerk
      })
    } catch (error) {
      console.warn('错误:', error)
    }
  }

  initLoad = async (type) => {
    // ! 这里写的就是垃圾，不想改了
    storage.getItem('user', async(error, str) => {
      try {
        let data = null
        if (str) {
          data = JSON.parse(str)

          this.自己从缓冲中拿用户数据 = data
          global.全局_在名片列表上从缓冲拿用户数据 = data
          // rsa
          storage.getItem('rsa', (error, str) => {
            global.全局_在名片列表这里再拿一次的rsa = str
            storage.getItem('http', (error, srt) => {
              global.全局_在名片列表这里再拿一次http = JSON.parse(str)
              this.setState({
                isShowContainer: true,
              })
            })
          })
       
          this.LoadLocalImageIm()
          this.apiGetClerkTagCodeList()
          if (type || type !== 'init') {
            this.zsLitRed && this.zsLitRed.initRequestNetworkData()
          }

          if (api.d.user) {
            const MineInfoData = await service.getMineClerk(data.merchantCode)
            if (!MineInfoData) {
              throw '数据异常'
            }
            this.getMineClerkInfoSuccess(MineInfoData)

            if (this.isAuthoerGetMerchant()) {
              const merchantInfo = await service.getMerchantInfo(data.merchantCode)
              this.setState({
                merchantData: merchantInfo
              })
              const clerkUserCount = await service.getClerkuserCount(data.merchantCode)
              this.setState({ staffCount: clerkUserCount })
            }
          }
        }
      } catch (e) {
        console.log('那里出的问题', e)
      } finally{
        this.setState({
         
          status: 'content'
        })
      }
    })
  }

  isAuthoerGetMerchant = () => {
    return api.d.user.merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_PSAA
      ||
      api.d.user.merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_PASTDUE
  }

  getMineClerkInfoSuccess = (data) => {
    if (data && data.id) {
      let hashMap = this.state.hashMap
      let items = []
      items.id = data.id
      items.isShare = false
      hashMap.push(items)
      this.setState({ oneselfCard: data, hashMap: hashMap, status: 'content' }, () => {
        if (data.groupId) {
          api.save('mainGroupId', data.groupId);
        }
      })
      IndexedDB.set('自己的企业名片', data)
    } else {
      this.setState({ oneselfCard: data }, () => {
        api.save('mainGroupId', '')
      });
    }
  }

  merchantInfoSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ merchantData: data, status: 'content' });
    }
  }

  select = async (data) => {
    const _result = await clerkListControl.navRouterClerkDetail(data.id)
    // util.onPressMerchantCardDetails({...data, ..._result})
    if (data && data) {
      if (data && data.userId === api.d.user.id) {
        util.touchRouterWechat(data.merchantCode, 'clerk', { ...data, ..._result });
      }
    }
  }

  onisShare = (data) => {
    let { oneselfCard } = this.state

    if (oneselfCard.id === data.id) {
      oneselfCard.isShare = !oneselfCard.isShare
      const tempOneselfCard = _.cloneDeep(oneselfCard)
      this.setState({
        oneselfCard: tempOneselfCard
      })
    } else {
      let cardList = this.zsLitRed.getData()
      cardList.forEach(item => {
        if (item.id === data.id) {
          item.isShare = !item.isShare
        } else {
          item.isShare = false
        }
      })
      this.zsLitRed.setData(cardList)
    }
  }

  // routers
  openQrcode = (data) => {
    this.openView("MerchantClerkQrcode", { data: data });
  }

  addMerchantClerk = () => {
    // 1. 如果没有申请入驻的话，就跳转申请入驻的那个页面（各个级别企业就是这个类别）
    if (MerchantTypePermission.isMerchantCheckIn()) {
      // 1.2 如果申请了入驻的话，判断是否是365的；如果是的话跳转专属365名片的编辑类型，不是的话走原来的线路
      this.openView("MerchantClertApply", { data: this.state.merchantData, isManage: true })
    } else {
      util.merchantCheckInPage()
    }
  }


  handleSortStatus = (index) => {
    const { coption } = this.state
    this.setState({
      coption: coption === index ? 0 : index
    })
  }

  btnSortMainTag = (index) => {
    const { coption, comList, clerkTypeOfMerchant } = this.state
    this.zsLitRed.scrollToTop()
    if (coption === 1) {
      const comListItem = comList[index]
      let tempComList = []
      comList.map(item => {
        item.selcted = item.id === comListItem.id
        tempComList.push(item)
      })

      this.setState({
        comSortTile: comListItem.tagName,
        comList: tempComList,
        orderBy: comListItem.orderBy || '',
      }, () => {
        this.zsLitRed.initRequestNetworkData()
      })
    } else if (coption === 2) {
      let tempIndex = index
      if (!index) {
        tempIndex = 0
      }
      const codeListItem = clerkTypeOfMerchant[tempIndex]
      this.isSeleteClerkTypeing = true
      this.setState({
        currentIndex: index,
        tagCodeSortTile: codeListItem.name || '全部类别',
        tagCode: codeListItem.code || null,
      }, () => {
        this.zsLitRed.initRequestNetworkData()
      })
    }
    this.setState({ isSortStatus: false, coption: 0 })
  }
  // 选择名片类型
  ckTypeitem = (data) => {
    const { typeList } = this.state
    if (!data) return
    const tempTypeList = []
    let typeTitle = '筛选'

    typeList.map(item => {
      if (item.id !== data.id) {
        item.isYesShow = false
      } else {
        item.isYesShow = !item.isYesShow
        this.setState({
          styleType: item.isYesShow ? item.styleType : '',
          typeTitle: item.isYesShow ? item.typeName : '筛选'
        })
      }
      tempTypeList.push(item)
    })
    this.setState({ typeList: tempTypeList, typeTitle: typeTitle })
  }

  // 选择身份类型
  ckBositem = (data) => {
    const { bosList } = this.state
    if (!data) return
    const tempBoxList = []
    let typeTitle = '筛选'
    bosList.map(item => {
      if (item.id !== data.id) {
        item.isYesShow = false
      } else {
        item.isYesShow = !item.isYesShow
        this.setState({
          role: item.isYesShow ? item.role : '',
          typeTitle: item.isYesShow ? item.typeName : '筛选'
        })
      }
      tempBoxList.push(item)
    })
    this.setState({ bosList: tempBoxList, typeTitle: typeTitle })
  }

  // 选择基础类型 value
  ckCompitem = (data) => {
    const { companyTypeList } = this.state
    if (!data) return
    const tempBoxList = []
    let typeTitle = '筛选'
    companyTypeList.map(item => {
      if (item.id !== data.id) {
        item.isYesShow = false
      } else {
        item.isYesShow = !item.isYesShow
        this.setState({
          level: item.isYesShow ? item.value : '',
          typeTitle: item.isYesShow ? item.typeName : '筛选'
        })
      }
      tempBoxList.push(item)
    })
    this.setState({ companyTypeList: tempBoxList, typeTitle: typeTitle })
  }

  ckClear = () => {
    const { bosList, typeList, companyTypeList } = this.state
    const styleType = "", role = '', level = ''

    const data = clerkListControl.clearCondition({
      bosList, typeList, companyTypeList
    })

    this.setState({
      styleType, role, level,
      bosList: data.bosList,
      typeList: data.typeList,
      companyTypeList: data.companyTypeList,
      typeTitle: "筛选"
    })
  }
  cksubmit = () => {
    this.setState({ isSortStatus: false, coption: 0 }, () => {
      this.zsLitRed.initRequestNetworkData()
    })
  }

  sreensView = () => {
    const { coption, comList, isSortStatus, typeList, bosList, companyTypeList, clerkTypeOfMerchant } = this.state
    const propsData = {
      typeList, bosList, companyTypeList,
      comList, merchantTypeList: clerkTypeOfMerchant, isSortStatus
    }
    return (
      <SreensView
        coption={coption}
        closePop={() => {
          this.setState({ isSortStatus: false, coption: 0 })
        }}
        ckTypeitem={this.ckTypeitem}
        ckBositem={this.ckBositem}
        ckCompitem={this.ckCompitem}
        btnSortMainTag={this.btnSortMainTag}
        ckClear={this.ckClear}
        cksubmit={this.cksubmit}
        {...propsData}
      />
    )
  }
  onisShareClear = () => {
    if (this.state.hashMap && this.state.hashMap.length > 0) {
      let hashMap = [];
      let refresh = false // 防止重新setState
      for (let i = 0; i < this.state.hashMap.length; i++) {
        let map = this.state.hashMap[i];
        if (map.isShare) {
          map.isShare = false;
          refresh = true;
        } else {
          map.isShare = false;
        }
        hashMap.push(map);
      }
      if (refresh) {
        this.setState({ hashMap: hashMap });
      }

    }

  }
  // 获取名片列表数据
  apiGetClerksBtFilter = async (pageIndex) => {
    const { tagCode, orderBy, role, level, styleType } = this.state
    try {
      const params = {
        tagCode,
        orderBy,
        role,
        level,
        styleType,
        client: 'app',
        mineMerchantCode: this.自己从缓冲中拿用户数据 &&this.自己从缓冲中拿用户数据.merchantCode
      }
      const { clerks, hashMap } = await clerkListControl.getClerkList({
        params: params,
        hashMap: this.state.hashMap,
        pageIndex
      })
      this.setState({
        cardList: clerks,
        hashMap: hashMap,
      })

      return new Promise(resole => {
        resole(clerks)
      })
    } catch (e) {
      this.zsLitRed.endRefresh()
    } finally {
      this.setState({
        status: 'content'
      })
    }
  }
  // 获取名片列表类别数据
  apiGetClerkTagCodeList = async () => {
    try {
      const _result = await service.getClerkTagCodeList()
      const tempCode = [...[{
        name: '全部分类', code: null, index: 0
      }], ..._result]
      this.setState({
        clerkTypeOfMerchant: tempCode
      })
    } catch (e) {
      console.warn('出错了：', e)
    }
  }

  _onScroll(event) {
    let y = event.nativeEvent.contentOffset.y
    Math.abs(y) > 10 && this.onisShareClear()
  }


  clerkListByNoMineMerchantView = () => {
    if (!this.state.isShowContainer) return <View />;
    return <ZSList
      ref={(ref) => this.zsLitRed = ref}
      renderIndexPath={this.cardListItemView}
      renderHeader={this.clerkTopView}
      requestNetworkData={this.apiGetClerksBtFilter}
      isShowOffset={true}
      isShowNormalEmptyView={false}
      onRefreshCallBackFunction={this.initLoad}
    />
  }

  clerkTopView = () => {
    const { oneselfCard } = this.state
    const topView = oneselfCard && oneselfCard.id
      ? this.mineClerkItemView()
      : this.noMineClerkView()
    return (
      <React.Fragment>
        <LiveListView />
        {topView}
      </React.Fragment>
    )
  }

  cardListItemView = ({ item, index }) => {
    return (
      <View key={index + item.clerkId} style={[styles.centerView]}>
        <ClerkItemView
          data={item}
          hashMap={this.state.hashMap}
          onisShare={this.onisShare}
          onPress={this.select}
          imageArr={this.imageArr}
          staffCount={this.state.staffCount}
          clerkApplyCount={this.state.clerkApplyCount || 0}
          width={screenW - 30}
          refreshCardList={this.initLoad}
        />
      </View>
    )
  }

  noMineClerkView = () => {
    if (MerchantTypePermission.is365StoreSale365()) return null
    return <NoMineClerk onPress={this.addMerchantClerk} />
  }

  mineClerkItemView = () => {
    function getCardStyles() {
      return { marginTop: Display.w1(16) }
    }

    const cardStyles = getCardStyles()
    return (
      <View style={[cardStyles, styles.centerView]}>
        <ClerkItemView
          data={this.state.oneselfCard}
          onPress={this.select}
          hashMap={this.state.hashMap}
          onisShare={this.onisShare}
          imageArr={this.imageArr}
          staffCount={this.state.staffCount}
          clerkApplyCount={this.state.clerkApplyCount || 0}
          width={screenW - 30}
        />
      </View>
    )
  }

  filterTabView = () => {
    const { comSortTile, tagCodeSortTile, typeTitle, coption } = this.state

    const propsData = {
      comSortTile, tagCodeSortTile, typeTitle, coption, handleSortStatus: this.handleSortStatus
    }

    return <FilterTabView {...propsData} />
  }

  renderContentView = () => {
    return (
      <View style={[styles.container, styles.absolute, { width: '100%', height: '100%' }]}>
        <View style={{ width: '100%', backgroundColor: '#ffffff' }}>
          {this.filterTabView()}
        </View>
        <View style={[styles.container, styles.relative, { backgroundColor: '#f4f4f4' }]}>
          {this.clerkListByNoMineMerchantView()}
          {this.sreensView()}
        </View>
        <SwitchNavigate navigation={this.props.navigation} />
      </View>
    )
  }

  render() {
    if (!this.state.isShowWrap) return <View />
    return (
      <React.Fragment>
        {this.renderContentView()}
        <AnimationCollapse ref={ref => this.AnimationCollapseRefs = ref} />
      </React.Fragment>
    )
  }
}

const mapStateToProps = (state) => {
  const { UserInfoReducer } = state
  return {
    UserInfoReducer
  }
}
export default connect(mapStateToProps)(MainClerk)