def shift():
    print("1 open")
    try:
        print("2 cook")
        raise ValueError("burnt!")
        print("3 serve")
    except ValueError:
        print("4 say sorry")
    finally:
        print("5 close")
    print("6 go home")

shift()
