
export class ApiFeatured{
    constructor(query,queryString){
        this.query=query
        this.queryString=queryString
    }

    filter(){
        const queryObj= {...this.queryString}
            const excludedFields=['sort','limit','page','fields']
            excludedFields.forEach(ele=> delete queryObj[ele])
             // لو مفيش أي فلتر في الكويري — رجّع الـ query الأصلية زي ما هي
            if (Object.keys(queryObj).length === 0) {
                return this; // مهم علشان تكمل السلسلة .sort().select() ...
            }
            let queryStr = JSON.stringify(queryObj);
                queryStr = queryStr.replace(
                /"(\w+)\[(gte|gt|lte|lt)\]":/g,
                (match, field, operator) => `"${field}":{"$${operator}":`
                );
            queryStr = queryStr.replace(/}(?=,|$)/g, '}}');
            this.query= this.query.find(JSON.parse(queryStr))
            console.log(JSON.parse(queryStr));
            return this
    }

    sort(){
        if (this.queryString.sort) {
            let sortby=this.queryString.sort.split(',').join(' ') 
            this.query=this.query.sort(sortby)
        }else{
            this.query=this.query.sort("-createdAt")
        }
        return this
    }

    select(){
        if (this.queryString.fields) {
            let fields=this.queryString.fields.split(',').join(' ') 
            this.query=this.query.select(fields)
        }else{
            this.query=this.query.select('-__v')
        }
        return this
    }

    pagination(){
            const page=this.queryString.page * 1 ||1
            const limit=this.queryString.limit* 1 ||100
            const skip=(page-1)*limit
            this.query=this.query.skip(skip).limit(limit)
            return this
    }

}

