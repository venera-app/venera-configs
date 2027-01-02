/** @type {import('./_venera_.js')} */

class CopyMangaRead extends ComicSource {
    name = "拷贝漫读"
    key = "copymangaread"
    version = "1.0.0"
    minAppVersion = "1.6.0"
    url = "https://cdn.jsdelivr.net/gh/venera-app/venera-configs@main/copymangaread.js"

    baseUrl = "https://copymangaread.com"
    ua = "LM-VEN-CMR/1.0"

    get headers() {
        return {
            "User-Agent": this.ua,
            "Referer": `${this.baseUrl}/`,
        }
    }

    async fetchHtml(url) {
        let res = await Network.get(url, this.headers)
        if (res.status !== 200) {
            throw `Invalid status code: ${res.status}`
        }
        return res.body
    }

    parsePath(href) {
        if (!href) return ""
        return href.replace(/^https?:\/\/[^/]+/, "").replace(/^\/+/, "").split(/[?#]/)[0]
    }

    parseCards(doc) {
        let seen = new Set()
        let comics = []
        for (let el of doc.querySelectorAll("a.cmr-work-card, a.cmr-upcard")) {
            let id = this.parsePath(el.attributes["href"] || "")
            if (!id || seen.has(id)) continue
            seen.add(id)
            let img = el.querySelector("img")
            let titleEl = el.querySelector(".cmr-work-name, .cmr-up-title")
            let subEl = el.querySelector(".cmr-up-ep, .cmr-ep-pill, .cmr-up-pg")
            let cover = img ? (img.attributes["src"] || img.attributes["data-src"] || "") : ""
            let title = (titleEl ? titleEl.text : (img ? img.attributes["alt"] || "" : "")).trim()
            if (!title) continue
            let tags = []
            if (subEl && subEl.text.trim()) {
                tags.push(subEl.text.trim())
            }
            comics.push(new Comic({
                id: id,
                title: title,
                subTitle: subEl ? subEl.text.trim() : "",
                cover: cover,
                tags: tags,
            }))
        }
        return comics
    }

    parseMaxPage(doc, fallback) {
        let maxPage = fallback
        for (let a of doc.querySelectorAll(".ag-pagination a.ag-page")) {
            let m = (a.attributes["href"] || "").match(/\/page\/(\d+)/)
            if (m) {
                let n = parseInt(m[1], 10)
                if (n > maxPage) maxPage = n
            }
        }
        return maxPage
    }

    explore = [
        {
            title: "拷贝漫读",
            type: "multiPartPage",
            load: async (page) => {
                let html = await this.fetchHtml(`${this.baseUrl}/`)
                let doc = new HtmlDocument(html)
                let comics = this.parseCards(doc)
                doc.dispose()
                return [
                    {
                        title: "热门连载",
                        comics: comics.slice(0, 16),
                        viewMore: {
                            page: "category",
                            attributes: {
                                category: "爱情",
                                param: "ai-qing",
                            },
                        },
                    },
                ]
            },
        },
        {
            title: "最近更新",
            type: "multiPageComicList",
            load: async (page) => {
                let p = page || 1
                let url = p <= 1 ? `${this.baseUrl}/` : `${this.baseUrl}/page/${p}`
                let html = await this.fetchHtml(url)
                let doc = new HtmlDocument(html)
                let comics = this.parseCards(doc)
                let maxPage = this.parseMaxPage(doc, p)
                doc.dispose()
                return { comics: comics, maxPage: maxPage }
            },
        },
    ]

    category = {
        title: "拷贝漫读",
        parts: [
            {
                name: "题材",
                type: "fixed",
                categories: [
                    { label: "爱情", target: { page: "category", attributes: { category: "爱情", param: "ai-qing" } } },
                    { label: "冒险", target: { page: "category", attributes: { category: "冒险", param: "mao-xian" } } },
                    { label: "奇幻", target: { page: "category", attributes: { category: "奇幻", param: "qi-huan" } } },
                    { label: "欢乐向", target: { page: "category", attributes: { category: "欢乐向", param: "huan-le-xiang" } } },
                    { label: "长条", target: { page: "category", attributes: { category: "长条", param: "zhang-tiao" } } },
                    { label: "校园", target: { page: "category", attributes: { category: "校园", param: "xiao-yuan" } } },
                    { label: "轻小说", target: { page: "category", attributes: { category: "轻小说", param: "qing-xiao-shuo" } } },
                    { label: "节操", target: { page: "category", attributes: { category: "节操", param: "jie-cao" } } },
                    { label: "悬疑", target: { page: "category", attributes: { category: "悬疑", param: "xuan-yi" } } },
                    { label: "热血", target: { page: "category", attributes: { category: "热血", param: "re-xue" } } },
                    { label: "耽美", target: { page: "category", attributes: { category: "耽美", param: "dan-mei" } } },
                ],
            },
        ],
        enableRankingPage: false,
    }

    categoryComics = {
        load: async (category, param, options, page) => {
            let p = page || 1
            let slug = param || "ai-qing"
            let url = p <= 1
                ? `${this.baseUrl}/categories/${slug}`
                : `${this.baseUrl}/categories/${slug}/page/${p}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            let comics = this.parseCards(doc)
            let maxPage = this.parseMaxPage(doc, p)
            doc.dispose()
            return { comics: comics, maxPage: maxPage }
        },
        optionList: [],
    }

    search = {
        load: async (keyword, options, page) => {
            let p = page || 1
            let q = encodeURIComponent(keyword.trim())
            let url = p <= 1
                ? `${this.baseUrl}/search?query=${q}`
                : `${this.baseUrl}/search/page/${p}?query=${q}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            let comics = this.parseCards(doc)
            let maxPage = this.parseMaxPage(doc, p)
            doc.dispose()
            return { comics: comics, maxPage: maxPage }
        },
        optionList: [],
        enableTagsSuggestions: false,
    }

    comic = {
        loadInfo: async (id) => {
            let path = this.parsePath(id)
            let url = `${this.baseUrl}/${path}`
            let html = await this.fetchHtml(url)
            let doc = new HtmlDocument(html)
            if (!path.startsWith("manga/")) {
                let seriesLink = doc.querySelector("a[href*='/manga/']")
                if (seriesLink) {
                    let sPath = this.parsePath(seriesLink.attributes["href"] || "")
                    if (sPath.startsWith("manga/")) {
                        doc.dispose()
                        url = `${this.baseUrl}/${sPath}`
                        path = sPath
                        html = await this.fetchHtml(url)
                        doc = new HtmlDocument(html)
                    }
                }
            }
            let h1 = doc.querySelector("h1.cmr-series-h1, h1")
            let title = h1 ? h1.text.trim() : path
            let coverEl = doc.querySelector("img.cmr-series-img")
            let cover = coverEl ? (coverEl.attributes["src"] || "") : ""
            let descEl = doc.querySelector(".cmr-series-desc")
            let description = descEl ? descEl.text.trim() : ""
            let tags = {}
            let authors = []
            for (let a of doc.querySelectorAll("a[href*='/authors/']")) {
                let name = a.text.trim()
                if (name && !authors.includes(name)) authors.push(name)
            }
            if (authors.length) tags["作者"] = authors
            let cats = []
            for (let a of doc.querySelectorAll("a[href*='/categories/']")) {
                let name = a.text.trim()
                if (name && !cats.includes(name)) cats.push(name)
            }
            if (cats.length) tags["分类"] = cats
            let chList = []
            let seenCh = new Set()
            for (let a of doc.querySelectorAll("a.cmr-toc-btn")) {
                let chId = this.parsePath(a.attributes["href"] || "")
                if (!chId || seenCh.has(chId)) continue
                seenCh.add(chId)
                let labelEl = a.querySelector(".cmr-toc-label")
                let chNum = parseInt(a.attributes["data-ch-num"] || "0", 10)
                let label = (labelEl ? labelEl.text : a.text).trim()
                chList.push({ id: chId, title: label || chId, num: chNum })
            }
            if (chList.length === 0) {
                chList.push({ id: path, title: "阅读", num: 1 })
            } else {
                chList.sort((a, b) => a.num - b.num)
            }
            let chapters = new Map()
            let chMap = new Map()
            for (let c of chList) {
                chMap.set(c.id, c.title)
            }
            chapters.set("章节", chMap)
            doc.dispose()
            return new ComicDetails({
                title: title,
                cover: cover,
                description: description,
                tags: tags,
                chapters: chapters,
                url: url,
            })
        },
        loadEp: async (comicId, epId) => {
            let path = this.parsePath(epId || comicId)
            let html = await this.fetchHtml(`${this.baseUrl}/${path}`)
            let doc = new HtmlDocument(html)
            let images = []
            for (let img of doc.querySelectorAll("img.cmr-page-img")) {
                let u = img.attributes["src"] || img.attributes["data-src"] || ""
                if (u) images.push(u)
            }
            doc.dispose()
            return { images: images }
        },
        onImageLoad: (url) => ({
            url: url,
            headers: this.headers,
        }),
        onThumbnailLoad: (url) => ({
            url: url,
            headers: this.headers,
        }),
        onClickTag: (namespace, tag) => {
            return {
                page: "search",
                attributes: {
                    keyword: tag,
                },
            }
        },
        link: {
            domains: ["copymangaread.com"],
            linkToId: (url) => {
                let m = url.match(/^https?:\/\/(?:www\.)?copymangaread\.com\/(manga\/[^/?#]+|[^/?#]+-c\d+-[a-f0-9]+)/i)
                return m ? m[1] : null
            },
        },
        enableTagsTranslate: false,
    }
}
