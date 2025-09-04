const React = require('react')
const { ViewPropTypes } = ReactNative = require('react-native')
const PropTypes = require('prop-types')
const {
  Dimensions,
  View,
  Animated,
  ScrollView,
  Platform,
  StyleSheet,
  ViewPagerAndroid,
  InteractionManager
} = ReactNative;
const TimerMixin = require('react-timer-mixin')

const SceneComponent = require('./SceneComponent')
const DefaultTabBar = require('./DefaultTabBar')
const ScrollableTabBar = require('./ScrollableTabBar')

const AnimatedViewPagerAndroid = Platform.OS === 'android' ?
  Animated.createAnimatedComponent(ViewPagerAndroid) :
  undefined;

const IS_IOS = Platform.OS === 'ios'
const dw = Dimensions.get('window').width
const dh = Dimensions.get('window').height

export default class ScrollableTabView extends React.Component {

  static defaultProps = {
    tabBarPosition: 'top',
    initialPage: 0,
    insetValue: 0,
    page: -1,
    onChangeTab: () => { },
    onScroll: () => { },
    contentProps: {},
    scrollWithoutAnimation: false,
    locked: false,
    prerenderingSiblingsNumber: 0,
    renderScrollHeader: <View></View>,
  }
  static props = {
    tabBarPosition: PropTypes.oneOf(['top', 'bottom', 'overlayTop', 'overlayBottom',]),
    initialPage: PropTypes.number,
    page: PropTypes.number,
    onChangeTab: PropTypes.func,
    onScroll: PropTypes.func,
    renderTabBar: PropTypes.any,
    style: ViewPropTypes.style,
    contentProps: PropTypes.object,
    scrollWithoutAnimation: PropTypes.bool,
    locked: PropTypes.bool,
    prerenderingSiblingsNumber: PropTypes.number,
    renderScrollHeader: PropTypes.any,
    headerHeight: PropTypes.number,
    onContentScroll: PropTypes.func
  }

  constructor(props) {
    super(props)
    const containerWidth = dw
    const containerHeight = dh
    const containerOffsetY = new Animated.Value(0)
    let scrollXIOS, scrollValue, positionAndroid, offsetAndroid

    if (IS_IOS) {
      scrollXIOS = new Animated.Value(props.initialPage * containerWidth)
      const containerWidthAnimatedValue = new Animated.Value(containerWidth)
      containerWidthAnimatedValue.__makeNative()
      scrollValue = Animated.divide(scrollXIOS, containerWidthAnimatedValue)

      const callListeners = this._polyfillAnimatedValue(scrollValue)
      scrollXIOS.addListener(({ value }) => callListeners(value / containerWidth))
    } else {
      positionAndroid = new Animated.Value(props.initialPage)
      offsetAndroid = new Animated.Value(0);
      scrollValue = Animated.add(positionAndroid, offsetAndroid)

      const callListeners = this._polyfillAnimatedValue(scrollValue)
      let positionAndroidValue = props.initialPage
      let offsetAndroidValue = 0
      positionAndroid.addListener(({ value }) => {
        positionAndroidValue = value
        callListeners(positionAndroidValue + offsetAndroidValue)
      })
      offsetAndroid.addListener(({ value }) => {
        offsetAndroidValue = value
        callListeners(positionAndroidValue + offsetAndroidValue)
      })
    }

    if (props.onContentScroll) {
      containerOffsetY.addListener(props.onContentScroll)
    }

    this.state = {
      tabBarHeight: 0,
      containerWidth,
      containerHeight,
      scrollXIOS,
      positionAndroid,
      offsetAndroid,
      currentPage: props.initialPage,
      scrollValue,
      containerOffsetY,
      sceneKeys: this.newSceneKeys({ currentPage: props.initialPage })
    }
  }
  
  componentDidUpdate(prevProps) {
    if (this.props.children !== prevProps.children) {
      this.updateSceneKeys({ page: this.state.currentPage, children: this.props.children })
    }

    if (this.props.page >= 0 && this.props.page !== this.state.currentPage) {
      this.goToPage(this.props.page)
    }
  }

  componentWillUnmount() {
    if (IS_IOS) {
      this.state.scrollXIOS.removeAllListeners();
    } else {
      this.state.positionAndroid.removeAllListeners();
      this.state.offsetAndroid.removeAllListeners();
    }
    if (this.props.onContentScroll) {
      this.state.containerOffsetY.removeListener(this.props.onContentScroll);
    }
  }

  updateSceneKeys = ({ page, children = this.props.children, callback = () => { } }) => {
    let newKeys = this.newSceneKeys({ previousKeys: this.state.sceneKeys, currentPage: page, children })
    this.setState({ currentPage: page, sceneKeys: newKeys }, callback)
  }

  newSceneKeys = ({ previousKeys = [], currentPage = 0, children = this.props.children }) => {
    let newKeys = [];
    this._children(children).forEach((child, idx) => {
      let key = this._makeSceneKey(child, idx);
      if (this._keyExists(previousKeys, key) || this._shouldRenderSceneKey(idx, currentPage)) {
        newKeys.push(key);
      }
    });
    return newKeys;
  }

  _polyfillAnimatedValue = (animatedValue) => {
    const listeners = new Set()
    const addListener = (listener) => {
      listeners.add(listener)
    }

    const removeListener = (listener) => {
      listeners.delete(listener)
    }

    const removeAllListeners = () => {
      listeners.clear();
    }

    animatedValue.addListener = addListener
    animatedValue.removeListener = removeListener
    animatedValue.removeAllListeners = removeAllListeners

    return (value) => listeners.forEach((listener) => listener({ value }))
  }

  goToPage = (pageNumber) => {
    const { containerWidth, currentPage } = this.state
    const { scrollWithoutAnimation } = this.props

    if (IS_IOS) {
      const offset = pageNumber * this.state.containerWidth
      if (this.scrollView) {
        this.scrollView.getNode().scrollTo({ x: offset, y: 0, animated: !scrollWithoutAnimation })
      }
    } else {
      if (this.scrollView) {
        if (scrollWithoutAnimation) {
          this.scrollView.getNode().setPageWithoutAnimation(pageNumber)
        } else {
          this.scrollView.getNode().setPage(pageNumber)
        }
      }
    }

    this.updateSceneKeys({
      page: pageNumber,
      callback: this._onChangeTab.bind(this, currentPage, pageNumber),
    });
  }

  _tabBarOnLayout = (event) => {
    this.setState({
      tabBarHeight: event.nativeEvent.layout.height
    })
  }

  renderTabBar = ({ ...tabBarProps }) => {
    const { containerOffsetY } = this.state
    const { insetValue, headerHeight, renderScrollHeader } = this.props
    const tabBarStyle = { zIndex: 100 }
    if (renderScrollHeader) {
      tabBarStyle.transform = [
        {
          translateY: containerOffsetY.interpolate({
            inputRange: [0, headerHeight - insetValue],
            outputRange: [headerHeight, insetValue],
            extrapolateRight: 'clamp',
          }),
        },
      ]
    }
    const tabBarContent = this.props.renderTabBar ? (
      this.props.renderTabBar(tabBarProps)
    ) : (
        <DefaultTabBar {...tabBarProps} />
      )

    return (
      <Animated.View onLayout={this._tabBarOnLayout} style={[tabBarStyle]}>
        {tabBarContent}
      </Animated.View>
    )
  }

  renderHeader = () => {
    const { renderScrollHeader, headerHeight } = this.props
    const { containerOffsetY, containerWidth } = this.state
    if (!renderScrollHeader) return null

    return (
      <Animated.View
        style={{
          position: 'absolute',
          zIndex: 10,
          top: 0,
          width: containerWidth,
          transform: [
            {
              translateY: containerOffsetY.interpolate({
                inputRange: [0, headerHeight],
                outputRange: [0, -headerHeight],
              })
            }
          ]
        }}>
        {renderScrollHeader()}
      </Animated.View>
    )
  }

  _shouldRenderSceneKey = (idx, currentPageKey) => {
    let numOfSibling = this.props.prerenderingSiblingsNumber;
    return idx < currentPageKey + numOfSibling + 1 && idx > currentPageKey - numOfSibling - 1;
  }

  _keyExists = (sceneKeys, key) => {
    return sceneKeys.find((sceneKey) => key === sceneKey)
  }

  _makeSceneKey = (child, idx) => {
    return child.props.tabLabel + '_' + idx
  }

  renderScrollableContent = () => {
    const scenes = this._composeScenes()

    return (
      <AnimatedViewPagerAndroid
        key={this._children().length}
        style={styles.container}
        initialPage={this.props.initialPage}
        onPageSelected={this._updateSelectedPage}
        keyboardDismissMode="on-drag"
        scrollEnabled={!this.props.locked}
        onPageScroll={Animated.event(
          [
            {
              nativeEvent: {
                position: this.state.positionAndroid,
                offset: this.state.offsetAndroid,
              },
            },
          ],
          {
            useNativeDriver: true,
            listener: this._onScroll,
          },
        )}
        ref={(scrollView) => {
          this.scrollView = scrollView;
        }}
        {...this.props.contentProps}>
        {scenes}
      </AnimatedViewPagerAndroid>
    )
  }
  _creatSceneParams = (index) => {
    const { renderScrollHeader, headerHeight, insetValue } = this.props
    const { currentPage, containerOffsetY, containerHeight, tabBarHeight } = this.state
    if (!renderScrollHeader) {
      return { isActive: currentPage == index }
    }
    const params = { index, isActive: currentPage == index, containerOffsetY, headerHeight }
    params.sceneHeight = headerHeight + containerHeight - tabBarHeight - insetValue
    return params
  };

  _composeScenes = () => {
    return this._children().map((child, idx) => {
      let key = this._makeSceneKey(child, idx)
      const showUpdate = this.props.renderScrollHeader
        ? true
        : this._shouldRenderSceneKey(idx, this.state.currentPage)
      return (
        <SceneComponent key={child.key} shouldUpdated={showUpdate} style={{ width: this.state.containerWidth }}>
          {this._keyExists(this.state.sceneKeys, key) ? (
            React.cloneElement(child, this._creatSceneParams(idx))
          ) : (
              <View tabLabel={child.props.tabLabel} />
            )}
        </SceneComponent>
      )
    });
  }

  _updateSelectedPage = (nextPage) => {
    let localNextPage = nextPage;
    if (typeof localNextPage === 'object') {
      localNextPage = nextPage.nativeEvent.position;
    }

    const currentPage = this.state.currentPage
    this.updateSceneKeys({
      page: localNextPage,
      callback: this._onChangeTab.bind(this, currentPage, localNextPage),
    })
  }
  _onChangeTab = (prevPage, currentPage) => {
    this.props.onChangeTab({
      i: currentPage,
      ref: this._children()[currentPage],
      from: prevPage,
    });
  }

  _onScroll = (e) => {
    if (IS_IOS) {
        const offsetX = e.nativeEvent.contentOffset.x
        if (offsetX === 0 && !this.scrollOnMountCalled) {
            this.scrollOnMountCalled = true
        } else {
            this.props.onScroll(offsetX / this.state.containerWidth)
        }
    } else {
        const { position, offset } = e.nativeEvent
        this.props.onScroll(position + offset)
    }
  }

  _handleLayout = (e) => {
    const { width, height } = e.nativeEvent.layout
    const { scrollXIOS } = this.state

    if (width && width > 0 && Math.round(width) !== Math.round(this.state.containerWidth)) {
      if (IS_IOS) {
        const containerWidthAnimatedValue = new Animated.Value(width)
        containerWidthAnimatedValue.__makeNative()
        scrollValue = Animated.divide(scrollXIOS, containerWidthAnimatedValue)
        this.setState({ containerWidth: width, scrollValue })
      } else {
        this.setState({ containerWidth: width });
      }
      InteractionManager.runAfterInteractions(() => {
        this.goToPage(this.state.currentPage)
      })
    }
    if (height && height > 0 && Math.round(height) !== Math.round(this.state.containerHeight)) {
      this.setState({ containerHeight: height });
    }
  }

  _children = (children = this.props.children) => {
    return React.Children.map(children, (child) => child)
  }

  render() {
    const { tabBarPosition, tabBarStyle } = this.props
    const { currentPage, scrollValue, containerWidth } = this.state
    const overlayTabs = tabBarPosition === 'overlayTop' || tabBarPosition === 'overlayBottom'
    let tabBarProps = {
      goToPage: this.goToPage,
      tabs: this._children().map((child) => child.props.tabLabel),
      activeTab: currentPage,
      scrollValue: scrollValue,
      containerWidth: containerWidth,
      tabBarStyle,
    }
    if (this.props.tabBarActiveTextColor) {
      tabBarProps.activeTextColor = this.props.tabBarActiveTextColor
    }
    if (this.props.tabBarInactiveTextColor) {
      tabBarProps.inactiveTextColor = this.props.tabBarInactiveTextColor
    }
    if (this.props.tabBarTextStyle) {
      tabBarProps.textStyle = this.props.tabBarTextStyle
    }
    if (this.props.tabBarUnderlineStyle) {
      tabBarProps.underlineStyle = this.props.tabBarUnderlineStyle
    }
    if (this.props.tabBarPaddingInset) {
      tabBarProps.paddingInset = this.props.tabBarPaddingInset
    }
    if (this.props.tabBarTabWidth) {
      tabBarProps.tabWidth = this.props.tabBarTabWidth
    }
    if (this.props.tabBarTabUnderlineWidth) {
      tabBarProps.tabUnderlineWidth = this.props.tabBarTabUnderlineWidth
    }
    if (overlayTabs) {
      tabBarProps.style = {
        position: 'absolute',
        left: 0,
        right: 0,
        [tabBarPosition === 'overlayTop' ? 'top' : 'bottom']: 0,
      }
    }

    return (
      <View style={[styles.container]} onLayout={this._handleLayout}>
        {this.renderHeader()}
        {tabBarPosition === 'top' && this.renderTabBar(tabBarProps)}
        {this.renderScrollableContent()}
        {(tabBarPosition === 'bottom' || overlayTabs) && this.renderTabBar(tabBarProps)}
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollableContentAndroid: {
    flex: 1,
  },
});
