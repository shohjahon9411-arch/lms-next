export class NotFoundError extends Error {
    constructor(status, message){
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class InternalServerError extends Error {
    constructor(status, message){
        super(typeof message === 'string' ? message : message?.message || 'Internal server error')
        this.status = status
        this.name = this.constructor.name
    }
}

export class ConflictError extends Error {
    constructor(status, message){
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class BadRequestError extends Error {
    constructor(status, message){
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class ForbiddenError extends Error {
    constructor(status, message){
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class UnAuthorizationError extends Error {
    constructor(status, message){
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class UnsupportedMediaTypeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = this.constructor.name;
  }
}